package org.di.participantdb.models;

import javax.persistence.Entity;
import javax.persistence.Id;
import javax.persistence.Table;
import javax.persistence.Column;
import javax.persistence.Temporal;
import javax.persistence.TemporalType;
import java.util.List;
import java.util.Date;
import javax.persistence.ManyToMany;
import javax.persistence.OneToMany;
import javax.persistence.ManyToOne;
import javax.persistence.CascadeType;
import javax.persistence.GeneratedValue;
import javax.persistence.SequenceGenerator;
import javax.persistence.GenerationType;
import static javax.persistence.GenerationType.SEQUENCE;



@Entity
@Table(name="teams")
public class Team {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "teams_generator")
    @SequenceGenerator(name="teams_generator", sequenceName = "teams_seq", allocationSize=50)
    @Column(name = "id", updatable = false, nullable = false)
    private long id;

    @Column(name="date_updated")
    @Temporal(TemporalType.TIMESTAMP)
    private Date dateUpdated;

    public long getId() {
        return id;
    }
    
    public void setDateUpdated(Date dateUpdated) {
        this.dateUpdated = dateUpdated;
    }
    
    public Date getDateUpdated() {
        return dateUpdated;
    }

    
    @Column(name="team_name")
    private String teamName;
    
    public void setTeamname(String teamName) {
        this.teamName = teamName;
    }
    
    public String getTeamname() {
        return teamName;
    }

    
    @Column(name="team_leader")
    private String teamLeader;
    
    public void setTeamleader(String teamLeader) {
        this.teamLeader = teamLeader;
    }
    
    public String getTeamleader() {
        return teamLeader;
    }

    
    @Column(name="role_name")
    private String roleName;
    
    public void setRolename(String roleName) {
        this.roleName = roleName;
    }
    
    public String getRolename() {
        return roleName;
    }
}
