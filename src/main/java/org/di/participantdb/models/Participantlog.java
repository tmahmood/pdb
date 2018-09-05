package org.di.participantdb.models;

import com.google.common.io.BaseEncoding;
import lombok.Data;
import org.hibernate.annotations.Type;

import javax.persistence.*;

import java.io.UnsupportedEncodingException;

import static javax.persistence.GenerationType.AUTO;



@Entity
@Table(name="participantlogs")
public class Participantlog extends AuditModel{

    @Id
    @GeneratedValue(strategy = AUTO, generator = "participantlog_generator")
    @SequenceGenerator(name="participantlog_generator", sequenceName = "participantlog_seq", allocationSize=1)
    @Column(name = "id", updatable = false, nullable = false)
    private long id;

    private String participantData;

    public String getParticipantData() {
        if (id < 1318) {
            return participantData;
        }

        try {
            String txt = new String(BaseEncoding.base64().decode(participantData), "UTF-8");
            return txt;
        } catch (UnsupportedEncodingException e) {
            e.printStackTrace();
        }
        return "";
    }

    public void setParticipantData(String participantData) {

        String encodedData = BaseEncoding.base64().encode(participantData.getBytes());
        this.participantData = encodedData;
    }
}
