package com.koshal.employee_management.controller;

import com.koshal.employee_management.entity.Employee;
import com.koshal.employee_management.repository.EmployeeJdbcRepository;
import com.koshal.employee_management.repository.EmployeeRepository;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/employees")
public class EmployeeController {
    private final EmployeeJdbcRepository employeeJdbcRepository;
    private final EmployeeRepository employeeRepository;

    public EmployeeController(EmployeeJdbcRepository employeeJdbcRepository, EmployeeRepository employeeRepository) {
        this.employeeJdbcRepository = employeeJdbcRepository;
        this.employeeRepository = employeeRepository;
    }

    @GetMapping
    public List<Employee> getAllEmployees() {
        return employeeRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Employee> getEmployeeById(@PathVariable Long id) {
        return employeeRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Employee addEmployee(@Valid @RequestBody Employee employee) {
        return employeeRepository.save(employee);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Employee> updateEmployee(
            @PathVariable Long id,
            @Valid @RequestBody Employee updatedEmployee) {

        return employeeRepository.findById(id)
                .map(employee -> {

                    employee.setName(updatedEmployee.getName());
                    employee.setEmail(updatedEmployee.getEmail());
                    employee.setDepartment(updatedEmployee.getDepartment());
                    employee.setSalary(updatedEmployee.getSalary());

                    return ResponseEntity.ok(employeeRepository.save(employee));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteEmployee(@PathVariable Long id) {

        if (!employeeRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        employeeRepository.deleteById(id);

        return ResponseEntity.noContent().build();
    }

    @GetMapping("/search")
    public List<Employee> searchEmployees(@RequestParam String name) {
        return employeeRepository.searchByName(name);
    }

    @GetMapping("/department/{department}")
    public List<Employee> getEmployeesByDepartment(
            @PathVariable String department) {

        return employeeRepository.findByDepartmentIgnoreCase(department);
    }

    @GetMapping("/salary")
    public List<Employee> getEmployeesBySalary(
            @RequestParam Double min) {

        return employeeRepository.findEmployeesWithSalaryGreaterThan(min);
    }

    @GetMapping("/jdbc")
    public List<Employee> getEmployeesUsingJdbc() {
        return employeeJdbcRepository.getEmployeesUsingJdbc();
    }

    @GetMapping("/jdbc/department")
    public List<Employee> searchDepartmentUsingJdbc(
            @RequestParam String department) {

        return employeeJdbcRepository.searchEmployeesByDepartment(department);
    }
}

