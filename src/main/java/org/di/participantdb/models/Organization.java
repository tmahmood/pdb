package org.di.participantdb.models;

import lombok.Data;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.util.Date;
import java.util.List;
import javax.persistence.CascadeType;
import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.JoinColumn;
import javax.persistence.ManyToMany;
import javax.persistence.ManyToOne;
import javax.persistence.OneToMany;
import javax.persistence.SequenceGenerator;
import javax.persistence.Table;
import javax.persistence.Temporal;
import javax.persistence.TemporalType;
import javax.persistence.UniqueConstraint;
import javax.sql.rowset.serial.SerialArray;

import static javax.persistence.GenerationType.AUTO;
import static javax.persistence.GenerationType.SEQUENCE;


@Data
@Accessors(chain = true)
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
    @JoinColumn(name="party_id", referencedColumnName="id")
    private Party party;
}
