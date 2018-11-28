package org.di.participantdb.models;

import org.junit.Test;
import org.junit.runner.RunWith;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.junit4.SpringRunner;

import java.time.LocalDate;
import static org.junit.Assert.*;

@RunWith(SpringRunner.class)
@DataJpaTest
@TestPropertySource(properties = "spring.jpa.properties.hibernate.default_schema=")
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_EACH_TEST_METHOD)
public class EventTest {

    @Test
    public void eventBuildTest() {
        Event event = new Event(
                "A test  event ",
                LocalDate.now(),
                "ROLE_ENTRY_DHAK",
                LocalDate.now()
        );
        assertEquals(
                "a test event",
                event.eventNameLower
        );
    }
}