package org.di.participantdb.models;

import lombok.Data;
import org.hibernate.annotations.Type;

import javax.persistence.*;

import static javax.persistence.GenerationType.AUTO;



@Data
@Entity
@Table(name="participantlogs")
public class Participantlog extends AuditModel{

    @Id
    @GeneratedValue(strategy = AUTO, generator = "participantlog_generator")
    @SequenceGenerator(name="participantlog_generator", sequenceName = "participantlog_seq", allocationSize=1)
    @Column(name = "id", updatable = false, nullable = false)
    private long id;

    @Lob
    @Column
    @Type(type="org.hibernate.type.MaterializedClobType")
    private String participantData;
}
