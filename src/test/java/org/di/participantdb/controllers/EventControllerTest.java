package org.di.participantdb.controllers;

import org.junit.jupiter.api.Test;
import org.junit.runner.RunWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.junit4.SpringRunner;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.web.context.WebApplicationContext;

import java.util.Arrays;
import java.util.List;

import static org.hamcrest.Matchers.is;
import static org.hamcrest.Matchers.isIn;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@RunWith(SpringRunner.class)
@SpringBootTest
@AutoConfigureMockMvc
class EventControllerTest {

    @Autowired
    WebApplicationContext context;
    @Autowired
    private MockMvc mvc;

    @WithMockUser(authorities = {"ROLE_ENTRY_BARI", "ROLE_USER"})
    @Test
    void fromRegion() throws Exception {
        final ResultActions resultActions = mvc.perform(
                get("/api/events/forRegion")
                        .contentType(MediaType.APPLICATION_JSON)
        )
                .andExpect(status().isOk());
        final List<Integer> ints = Arrays.asList(253, 542, 1292);
        for (int i = 0; i < 3; i++) {
            String q = String.format("$._embedded.events[%d].id", i);
            resultActions.andExpect(jsonPath(q, isIn(ints)));
        }
    }


    @WithMockUser(authorities = {"ROLE_ENTRY_BARI", "ROLE_USER"})
    @Test
    void fromRegionByTimePeriod() throws Exception {
        mvc.perform(
                get("/api/events/forRegionByTimePeriod/2018/4?projection=eventDetails")
                        .contentType(MediaType.APPLICATION_JSON)
        )
                .andExpect(status().isOk())
                .andExpect(jsonPath("$._embedded.events[0].id", is(253)));
    }

    @WithMockUser(authorities = {"ROLE_ENTRY_BARI", "ROLE_USER"})
    @Test
    void patchEventParticipants() throws Exception {
        mvc.perform(
                patch("/api/events/253")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"eventName\": \"Change Event Name\"}")
        ).andExpect(status().is2xxSuccessful());
    }

    @WithMockUser(authorities = {"ROLE_ENTRY_BARI", "ROLE_USER"})
    @Test
    void fromRegionByTimePeriodStartOfTheMonth() throws Exception {
        mvc.perform(
                get("/api/events/forRegionByTimePeriod/2020/3?projection=eventDetails")
                        .contentType(MediaType.APPLICATION_JSON)
        )
                .andExpect(status().isOk())
                .andExpect(jsonPath("$._embedded.events[0].id", is(1292)));
    }

}