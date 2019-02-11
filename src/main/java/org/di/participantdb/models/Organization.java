package org.di.participantdb.models;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.ToString;
import lombok.experimental.Accessors;

import javax.persistence.*;

import static javax.persistence.GenerationType.AUTO;


@EqualsAndHashCode(callSuper = true)
@Data
@Accessors(chain = true)
@ToString(exclude = "party")
@Entity
@Table(name="organizations", uniqueConstraints=@UniqueConstraint(columnNames={"name", "party_id"}))
public class Organization extends AuditModel {

    @Id
    @GeneratedValue(strategy = AUTO, generator = "organization_generator")
    @SequenceGenerator(name="organization_generator", sequenceName = "organization_seq", allocationSize=1)
    @Column(name="id", updatable = false, nullable = false)
    private long id;

    @Column
    String name;

    @ManyToOne
    @JsonIgnoreProperties({"organizations", "organization", "participants", "participant"})
    @JoinColumn(name="party_id", referencedColumnName="id")
    private Party party;

}
