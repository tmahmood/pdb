package org.di.participantdb.models;

import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;
import lombok.Data;
import javax.persistence.*;


@EqualsAndHashCode(callSuper = true)
@Accessors(chain=true)
@Data
@Entity
@Table(name="participant_categories", uniqueConstraints = {@UniqueConstraint(
        columnNames = {"name", "phone"})})
public class ParticipantCategory extends AuditModel {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO, generator = "participant_categories_generator")
    @SequenceGenerator(name="participant_categories_generator", sequenceName = "participant_categories_seq", allocationSize=1)
    @Column(name = "id", updatable = false, nullable = false)
    private long id;

    String name;

    String phone;

    String categoryName;

    boolean masterTrainer;

    boolean fellow;

}
