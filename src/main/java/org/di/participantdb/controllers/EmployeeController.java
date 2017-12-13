package org.di.participantdb.controllers;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseBody;
import org.di.participantdb.models.Employee;
import org.di.participantdb.repositories.EmployeeRepository;

@Controller    // This means that this class is a Controller
@RequestMapping(path="/Employee")
public class EmployeeController {
    @Autowired
    private EmployeeRepository EmployeeRepository;

    @GetMapping(path="/all")
    public @ResponseBody Iterable<Employee> getAllEmployee() {
        return  EmployeeRepository.findAll();
    }
}
