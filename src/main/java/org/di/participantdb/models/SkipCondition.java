package org.di.participantdb.models;

import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import javax.persistence.*;

@EqualsAndHashCode(callSuper = true)
@Accessors(chain = true)
@Data
@Entity
@Table(
        name = "skip_conditions",
        uniqueConstraints = {@UniqueConstraint(columnNames = {"for_role", "skip_level"})}
)
public class SkipCondition extends AuditModel {

    @Column(name = "for_role")
    String forRole;
    @Column(name = "skip_level")
    int skipLevel;
    @Column(name = "to_level")
    int toLevel;
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO, generator = "skip_conditions_generator")
    @SequenceGenerator(name = "skip_conditions_generator", sequenceName = "skip_conditions_seq", allocationSize = 1)
    @Column(name = "id", updatable = false, nullable = false)
    private long id;
}
