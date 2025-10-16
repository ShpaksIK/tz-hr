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