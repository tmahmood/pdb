package org.di.participantdb.controllers;

import org.di.participantdb.services.UserRoleService;
import org.junit.Before;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.context.ContextConfiguration;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.junit.jupiter.SpringExtension;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;


@ExtendWith(SpringExtension.class)

@SpringBootTest
@ContextConfiguration
class EventControllerTest {

    private MockMvc mvc;
    @Autowired
    private WebApplicationContext context;
    @Autowired
    private UserRoleService userRoleService;

    @Before
    public void setup() {
        mvc = MockMvcBuilders
                .webAppContextSetup(context)
                .apply(springSecurity())
                .build();
    }

    @WithMockUser(value = "admin", roles = {"ADMIN"})
    @Test
    void testFindOrCreateEvent() throws Exception {
        String userName = userRoleService.getUsername();
        assertEquals("admin", userName);
        mvc.perform(
                get("api/events/")
                        .contentType(
                                MediaType.APPLICATION_JSON
                        )
        ).andExpect(status().isOk());
    }

}