package org.di.participantdb.models;

import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import javax.persistence.*;

import java.nio.charset.StandardCharsets;
import java.util.Optional;

import static com.google.common.io.BaseEncoding.*;
import static javax.persistence.GenerationType.AUTO;


@EqualsAndHashCode(callSuper = true)
@Entity
@Data
@Accessors(chain = true)
@Table(name="participantlogs")
public class Participantlog extends AuditModel{

    @Id
    @GeneratedValue(strategy = AUTO, generator = "participantlog_generator")
    @SequenceGenerator(name="participantlog_generator", sequenceName = "participantlog_seq", allocationSize=1)
    @Column(name = "id", updatable = false, nullable = false)
    private long id;

    private String userName;

    private String participantData;

    private String action;
    private long participantId;

    public String getParticipantData() {
        if (id < 1318) {
            return participantData;
        }
        return new String(base64().decode(participantData), StandardCharsets.UTF_8);
    }

    public void setParticipantData(String participantData) {
        this.participantData = base64().encode(participantData.getBytes());
    }

}
