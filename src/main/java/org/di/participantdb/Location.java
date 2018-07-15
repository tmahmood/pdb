package org.di.participantdb;

import java.util.List;


public class Location {

    private String name;
    
    public void setName(String name) {
        this.name = name;
    }
    
    public String getName() {
        return name;
    }

    private long id;
    
    public void setId(long id) {
        this.id = id;
    }
    
    public long getId() {
        return id;
    }

    public Location(String name, long id, List<Location> locations, String locationType) {
        this.name = name;
        this.id = id;
        this.locations = locations;
        this.locationType = locationType;
    }

    
    private List<Location> locations;
    
    public void setLocations(List<Location> locations) {
        this.locations = locations;
    }
    
    public List<Location> getLocations() {
        return locations;
    }

    
    private String locationType;
    
    public void setLocationtype(String locationType) {
        this.locationType = locationType;
    }
    
    public String getLocationtype() {
        return locationType;
    }
}

