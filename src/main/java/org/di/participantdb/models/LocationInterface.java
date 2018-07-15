package org.di.participantdb.models;

import java.util.HashMap;
import java.util.List;
import org.di.participantdb.Location;

public interface LocationInterface {

    public String name = "<ERR>";
    public long id = 0;
    public List<Location> locations = null;

    public Location toLocation();
    public List<Location> getChildLocations();

}

