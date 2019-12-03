package org.di.participantdb.controllers;


import com.querydsl.core.Tuple;
import javassist.bytecode.ByteArray;
import org.apache.tomcat.util.http.fileupload.IOUtils;
import org.di.participantdb.models.EventDetailsProjection;
import org.di.participantdb.repositories.EventRepository;
import org.di.participantdb.services.ParticipantCategoryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.rest.core.annotation.RestResource;
import org.springframework.hateoas.EntityModel;
import org.springframework.hateoas.CollectionModel;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.web.bind.annotation.RestController;

import javax.servlet.http.HttpServletResponse;
import java.io.*;
import java.security.Principal;
import java.util.List;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

@RestController
public class ParticipantCategoryController {

    private ParticipantCategoryService participantCategoryService;

    @Autowired
    public ParticipantCategoryController(ParticipantCategoryService participantCategoryService, EventRepository eventRepository) {
        this.participantCategoryService = participantCategoryService;
    }

    @RestResource
    @RequestMapping(path = "/api/participantCategories/search/attendance", produces = {MediaType.APPLICATION_JSON_VALUE})
    @ResponseBody
    ResponseEntity<CollectionModel<EntityModel<ParticipantAttendance>>> findAttendance() {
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


    @Transactional(readOnly = true)
    @RequestMapping(path = "/participantCategories/exportZip")
    public void zipFiles(HttpServletResponse response) throws IOException {
        response.setContentType("application/octet-stream");
        response.setHeader("Content-Disposition", "attachment;filename=download.zip");
        response.setStatus(HttpServletResponse.SC_OK);
        participantCategoryService.exportParticipatedEvents(response);

    }

}
