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
import org.springframework.web.context.WebApplicationContext;

import static org.hamcrest.Matchers.is;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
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
        mvc.perform(
                get("/api/events/forRegion")
                        .contentType(MediaType.APPLICATION_JSON)
        )
                .andExpect(status().isOk())
                .andExpect(jsonPath("$._embedded.events[0].id", is(253)))
                .andExpect(jsonPath("$._embedded.events[1].id", is(542)));
    }


    @WithMockUser(authorities = {"ROLE_ENTRY_BARI", "ROLE_USER"})
    @Test
    void fromRegionByTimePeriod() throws Exception {
        mvc.perform(
                get("/api/events/forRegionByTimePeriod/2018/4")
                        .contentType(MediaType.APPLICATION_JSON)
        )
                .andExpect(status().isOk())
                .andExpect(jsonPath("$._embedded.events[0].id", is(253)));
    }

}