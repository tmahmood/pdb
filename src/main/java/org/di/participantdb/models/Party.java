package org.di.participantdb.models;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import javax.persistence.*;
import java.util.List;

import static javax.persistence.GenerationType.AUTO;


@EqualsAndHashCode(callSuper = true)
@Accessors(chain = true)
@Data
@Entity
@Table(name="parties")
public class Party extends AuditModel {

    @Id
    @GeneratedValue(strategy = AUTO, generator = "party_generator")
    @SequenceGenerator(name = "party_generator", sequenceName = "party_seq", allocationSize = 1)
    @Column(name = "id", updatable = false, nullable = false)
    private long id;

    @Column(unique = true)
    String name;

    @JsonProperty("organizations")
    @JsonIgnoreProperties({"party", "participants"})
    @OneToMany(mappedBy = "party", targetEntity = Organization.class, cascade = CascadeType.ALL)
    private List<Organization> organizations;
}
