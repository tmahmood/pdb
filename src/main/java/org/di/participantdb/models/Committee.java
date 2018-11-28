package org.di.participantdb.models;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import javax.persistence.*;
import java.io.Serializable;
import java.util.Date;

import static javax.persistence.GenerationType.AUTO;


@EqualsAndHashCode(callSuper = true)
@Accessors(chain = true)
@Data
@Entity
@Table(name="committees")
public class Committee extends AuditModel {

    @Id
    @GeneratedValue(strategy = AUTO, generator = "committee_generator")
    @SequenceGenerator(name="committee_generator", sequenceName = "committee_seq", allocationSize=1)
    @Column(name = "id", updatable = false, nullable = false)
    private long id;

    @JsonProperty("name")
    @Column(unique=true)
    String name;

    @Column(name="extra_details")
    boolean extraDetails;
}
