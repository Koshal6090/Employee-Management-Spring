package com.koshal.employee_management.repository;
import com.koshal.employee_management.entity.Employee;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public class EmployeeJdbcRepository {

    private final JdbcTemplate jdbcTemplate;

    public EmployeeJdbcRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<Employee> getEmployeesUsingJdbc() {

        String sql = "SELECT * FROM employees";

        return jdbcTemplate.query(sql, (rs, rowNum) -> {
            Employee employee = new Employee();

            employee.setId(rs.getLong("id"));
            employee.setName(rs.getString("name"));
            employee.setEmail(rs.getString("email"));
            employee.setDepartment(rs.getString("department"));
            employee.setSalary(rs.getDouble("salary"));

            return employee;
        });
    }

    public List<Employee> searchEmployeesByDepartment(String department) {

        String sql = "SELECT * FROM employees WHERE department = ?";

        return jdbcTemplate.query(sql, (rs, rowNum) -> {
            Employee employee = new Employee();

            employee.setId(rs.getLong("id"));
            employee.setName(rs.getString("name"));
            employee.setEmail(rs.getString("email"));
            employee.setDepartment(rs.getString("department"));
            employee.setSalary(rs.getDouble("salary"));

            return employee;
        }, department);
    }
}