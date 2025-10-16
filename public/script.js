var EMPLOYEES;

// Открытие / закрытие модального окна для добавления сотрудника
const employeeModalBlock = document.getElementById('employeeModal');
let isOpenEmployeeModal = false;

function switchEmployeeModal() {
    if (isOpenEmployeeModal) {
        employeeModalBlock.style.display = 'none';
    } else {
        employeeModalBlock.style.display = 'block';
    }
    isOpenEmployeeModal = !isOpenEmployeeModal;
}

// Закрытие модального окна при клике вне его
window.onclick = function(event) {
    const modal = document.getElementById('employeeModal');
    if (event.target === modal) {
        switchEmployeeModal();
    }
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
        
        const departmentSelect = document.getElementById('departmentFilter');
        const positionSelect = document.getElementById('positionFilter');

        filters.departments.forEach(d => {
            const option = document.createElement('option');
            option.value = d;
            option.textContent = d;
            departmentSelect.appendChild(option);
        });

        filters.positions.forEach(p => {
            const option = document.createElement('option');
            option.value = p;
            option.textContent = p;
            positionSelect.appendChild(option);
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
                <button class="btn" onclick="editEmployee(${employee.id})" 
                    ${!employee.is_active ? 'disabled' : ''}>
                    Редактировать
                </button>
                <button class="btn btn-danger" onclick="dismissEmployee(${employee.id})" 
                    ${!employee.is_active ? 'disabled' : ''}>
                    Уволить
                </button>
            </td>
        `;
        
        tbody.appendChild(row);
    });
}

function editEmployee(employeeId) {

}

function dismissEmployee(employeeId) {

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