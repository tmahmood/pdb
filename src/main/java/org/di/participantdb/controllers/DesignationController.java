package org.di.participantdb.controllers;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.web.bind.annotation.RequestBody;
import org.di.participantdb.models.*;
import org.di.participantdb.repositories.*;
import java.util.Date;
import java.util.List;
import java.util.HashMap;
import java.util.ArrayList;
import lombok.Data;


@Controller    // This means that this class is a Controller
@RequestMapping(path="/api/designations")
public class DesignationController {
    private DesignationRepository designationRepository;


    public DesignationController(DesignationRepository designationRepository) {
        this.designationRepository = designationRepository;
    }

}
