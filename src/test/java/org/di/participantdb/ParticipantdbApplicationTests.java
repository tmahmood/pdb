package org.di.participantdb;



import org.junit.Test;
import org.springframework.web.context.WebApplicationContext;
import org.springframework.mock.http.MockHttpOutputMessage;
import org.junit.Before;
import org.springframework.beans.factory.annotation.Autowired;
import org.junit.runner.RunWith;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.junit4.SpringRunner;
import org.springframework.test.web.servlet.MockMvc;
import static org.junit.Assert.*;
import static org.junit.Assert.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.springframework.test.web.servlet.setup.MockMvcBuilders.*;
import static org.hamcrest.Matchers.*;

import io.restassured.RestAssured;
import io.restassured.response.Response;



@RunWith(SpringRunner.class)
@SpringBootTest
public class ParticipantdbApplicationTests {


    private MockMvc mockMvc;


    @Before
    public void setup() throws Exception {
        this.mockMvc = webAppContextSetup(webApplicationContext).build();
    }


    @Autowired
    private WebApplicationContext webApplicationContext;

	@Test
	public void contextLoads() {
	}
    
    @Test
    public void storeInformation() throws Exception {
        Response response = RestAssured.get("https://localhost:8094/pdb/user");
        assertEqueals(200, response.getStatusCode());
    }

}
