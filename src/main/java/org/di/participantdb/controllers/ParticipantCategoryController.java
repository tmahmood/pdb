package org.di.participantdb.controllers;


import com.fasterxml.jackson.databind.ObjectWriter;
import com.fasterxml.jackson.dataformat.csv.CsvMapper;
import com.fasterxml.jackson.dataformat.csv.CsvSchema;
import org.di.participantdb.formats.ParticipantAttendanceMixin;
import org.di.participantdb.models.ParticipantCategory;
import org.di.participantdb.services.ParticipantCategoryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.rest.core.annotation.RestResource;
import org.springframework.hateoas.Resource;
import org.springframework.hateoas.Resources;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.web.bind.annotation.RestController;

import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.io.PrintWriter;
import java.security.Principal;
import java.util.List;

@RestController
public class ParticipantCategoryController {

    private ParticipantCategoryService participantCategoryService;

    @Autowired
    public ParticipantCategoryController(ParticipantCategoryService participantCategoryService) {
        this.participantCategoryService = participantCategoryService;
    }

    @RestResource
    @RequestMapping(path = "/api/participantCategories/search/attendance", produces = {MediaType.APPLICATION_JSON_VALUE})
    @ResponseBody
    ResponseEntity<Resources<Resource<ParticipantAttendance>>> findAttendance() {
        return new ResponseEntity<>(
                participantCategoryService.toJson(
                        participantCategoryService.findAttendance()
                ), HttpStatus.OK
        );
    }

    private void updateResponse(HttpServletResponse response, String fileName) {
        response.addHeader("Content-Type", "application/csv");
        response.addHeader("Content-Disposition", "attachment; filename=" + fileName);
        response.setCharacterEncoding("UTF-8");
    }

    @Transactional(readOnly = true)
    @RequestMapping(path = "/participantCategories/export")
    public void getAttendanceByEvent(Principal user, HttpServletResponse response) throws IOException {
        updateResponse(response, "all_attendances.csv");
        List<ParticipantAttendance> attendance = participantCategoryService.convertTuplesToListOfObjects(
                participantCategoryService.findAttendance()
        );
        participantCategoryService.generateCSVFromResult(attendance, response.getWriter());
    }

}
