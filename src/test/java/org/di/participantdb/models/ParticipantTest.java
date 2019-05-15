package org.di.participantdb.models;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.test.context.junit.jupiter.SpringExtension;

import static org.junit.jupiter.api.Assertions.*;

@ExtendWith(SpringExtension.class)
public class ParticipantTest {

    @Test
    void getPhoneWithBDCode() {
        Participant participant = new Participant();
        participant.setPhone("0171173823623,32389238932");
        assertEquals("=\"+880171173823623,+8832389238932\"", participant.getPhoneWithBDCode());
    }
}