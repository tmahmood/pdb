package org.di.participantdb.models;

import javax.persistence.Entity;
import javax.persistence.Id;
import javax.persistence.Table;
import javax.persistence.Column;
import javax.persistence.Temporal;
import javax.persistence.TemporalType;
import java.util.Set;
import java.util.List;
import javax.persistence.ManyToMany;
import javax.persistence.JoinTable;
import javax.persistence.OneToMany;
import javax.persistence.ManyToOne;
import javax.persistence.CascadeType;
import javax.persistence.FetchType;
import java.util.Date;
import org.di.participantdb.models.User;
import java.io.Serializable;
import javax.persistence.GeneratedValue;
import javax.persistence.SequenceGenerator;
import javax.persistence.GenerationType;
import static javax.persistence.GenerationType.SEQUENCE;


@Entity
@Table(name="roles", schema = "di")
public class Role implements Serializable {

    @Id
    @GeneratedValue(strategy = SEQUENCE, generator = "role_generator")
    @SequenceGenerator(name="role_generator", sequenceName = "role_seq", allocationSize=50)
    @Column(name = "id", updatable = false, nullable = false)
    
    private long id;
    @Column(unique=true)
    private String roleName;

    public long getId() {
        return id;
    }
    
    public void setRoleName(String roleName) {
        this.roleName = roleName;
    }
    
    public String getRoleName() {
        return roleName;
    }

    @ManyToMany(fetch=FetchType.EAGER, targetEntity=User.class, mappedBy="roles", cascade=CascadeType.MERGE)
    private Set<User> users;

    public Set<User> getUsers() { 
        return users;
    }

}
