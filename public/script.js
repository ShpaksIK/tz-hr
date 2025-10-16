var EMPLOYEES, currentEditingId;
const modalTitleElement = document.getElementById('modalTitle');
const modalButtonElement = document.getElementById('modalButton');

// Открытие / закрытие модального окна для добавления / редактирования сотрудника
const employeeModalBlock = document.getElementById('employeeModal');
let isOpenEmployeeModal = false;

function switchEmployeeModal(type) {
    if (type === 'edit') {
        modalTitleElement.textContent = 'Редактировать сотрудника';
        modalButtonElement.textContent = 'Сохранить';
    } else {
        modalTitleElement.textContent = 'Добавить сотрудника';
        modalButtonElement.textContent = 'Добавить сотрудника';
    }

    if (isOpenEmployeeModal) {
        employeeModalBlock.style.display = 'none';
    } else {
        employeeModalBlock.style.display = 'block';
    }

    isOpenEmployeeModal = !isOpenEmployeeModal;
}

window.onload = function() {
    loadFilters();
    loadEmployees();
}

async function loadEmployees() {
    try {
        const response = await fetch(`/api/employees`);
        const employees = await response.json();
        EMPLOYEES = employees;
        displayEmployees(employees);
    } catch (error) {
        console.error('Ошибка при загрузке сотрудников:', error);
        alert('Ошибка загрузки данных');
    }
}

async function loadFilters() {
    try {
        const response = await fetch('/api/filters');
        const filters = await response.json();
        
        const departmentSelectElement = document.getElementById('departmentFilter');
        const positionSelectElement = document.getElementById('positionFilter');
        const positionSetElement = document.getElementById('positionSet');

        filters.departments.forEach(d => {
            const option = document.createElement('option');
            option.value = d;
            option.textContent = d;
            departmentSelectElement.appendChild(option);
        });

        filters.positions.forEach(p => {
            const option1 = document.createElement('option');
            option1.value = p;
            option1.textContent = p;
            positionSelectElement.appendChild(option1);
            
            const option2 = document.createElement('option');
            option2.value = p;
            option2.textContent = p;
            positionSetElement.appendChild(option2);
        });
    } catch (error) {
        console.error('Ошибка при загрузке фильтров:', error);
    }
}

function displayEmployees(employees) {
    const tbody = document.getElementById('employeesTableBody');
    tbody.innerHTML = '';

    employees.forEach(employee => {
        const row = document.createElement('tr');
        
        row.innerHTML = `
            <td>${employee.last_name} ${employee.first_name} ${employee.patronymic}</td>
            <td>${employee.birth_date}</td>
            <td>${employee.passport_series} ${employee.passport_number}</td>
            <td>${employee.phone}</td>
            <td>${employee.email}</td>
            <td>${employee.address}</td>
            <td>${employee.department}</td>
            <td>${employee.position}</td>
            <td>${employee.salary}</td>
            <td>${employee.hire_date}</td>
            <td class="${employee.is_active ? 'status-active' : 'status-fired'}">
                ${employee.status}
            </td>
            <td class="table_actions">
                <button class="btn ${!employee.is_active ? 'disabled' : ''}" onclick="editEmployee(${employee.id})">
                    Редактировать
                </button>
                <button class="btn btn-danger ${!employee.is_active ? 'disabled' : ''}" onclick="dismissEmployee(${employee.id})">
                    Уволить
                </button>
            </td>
        `;
        
        tbody.appendChild(row);
    });
}

async function editEmployee(employeeId) {
    try {
        const response = await fetch(`/api/employees/${employeeId}`);
        const employee = await response.json();

        currentEditingId = employeeId;
    
        document.getElementById('lastName').value = employee.last_name;
        document.getElementById('firstName').value = employee.first_name;
        document.getElementById('patronymic').value = employee.patronymic;
        document.getElementById('birthDate').value = employee.birth_date;
        document.getElementById('passport_series').value = employee.passport_series;
        document.getElementById('passport_number').value = employee.passport_number;
        document.getElementById('phone').value = employee.phone;
        document.getElementById('email').value = employee.email;
        document.getElementById('address').value = employee.address;
        document.getElementById('positionSet').value = employee.position;
        document.getElementById('salary').value = employee.salary;
        document.getElementById('hireDate').value = employee.hire_date;

        switchEmployeeModal(type='edit');
    } catch (error) {
        console.error('Ошибка загрузки данных сотрудника:', error);
        alert('Ошибка загрузки данных');
    }
}

async function saveEmployee(event) {
    event.preventDefault();

    const employeeData = {
        last_name: document.getElementById('lastName').value,
        first_name: document.getElementById('firstName').value,
        patronymic: document.getElementById('patronymic').value,
        birth_date: document.getElementById('birthDate').value,
        passport_series: parseInt(document.getElementById('passport_series').value),
        passport_number: parseInt(document.getElementById('passport_number').value),
        phone: document.getElementById('phone').value,
        email: document.getElementById('email').value,
        address: document.getElementById('address').value,
        position: document.getElementById('positionSet').value,
        salary: parseFloat(document.getElementById('salary').value),
        hire_date: document.getElementById('hireDate').value
    };

    try {
        const url = currentEditingId ? 
            `/api/employees/${currentEditingId}` : 
            '/api/employees';
        const method = currentEditingId ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(employeeData)
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error);
        }

        switchEmployeeModal();
        loadEmployees();
    } catch (error) {
        console.error('Ошибка при сохранении:', error);
        alert(`Ошибка: ${error.message}`);
    }
}

async function dismissEmployee(employeeId) {
    try {
        const response = await fetch(`/api/employees/${employeeId}/dismiss`, {
            method: 'PUT'
        });

        if (!response.ok) {
            throw new Error('Ошибка увольнения сотрудника');
        }

        loadEmployees();
    } catch (error) {
        console.error('Ошибка увольнения:', error);
        alert('Ошибка увольнения сотрудника');
    }

}

// Применение фильтров
function acceptFilters() {
    const departmentSelect = document.getElementById('departmentFilter');
    const positionSelect = document.getElementById('positionFilter');
    const searchInput = document.getElementById('searchInput');
    
    const filteredEmployees = EMPLOYEES.filter(employee => {
        const departmentCondition = departmentSelect.value === '' ? true : false;
        const positionCondition = positionSelect.value === '' ? true : false;
        let searchCondition = true;
        
        if (searchInput.value) {
            const fullName = `${employee.last_name} ${employee.first_name} ${employee.patronymic}`.toLowerCase();
            searchCondition = fullName.includes(searchInput.value.toLowerCase());
        }

        return (departmentCondition || employee.department == departmentSelect.value)
            && (positionCondition || employee.position == positionSelect.value) 
            && searchCondition
    })

    displayEmployees(filteredEmployees);
}