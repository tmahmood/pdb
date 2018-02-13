import * as React from 'react';
import {Navbar, NavItem, NavbarBrand, Nav, Container} from 'reactstrap';
import {BrowserRouter as Router, Route, NavLink, Redirect } from 'react-router-dom'
import NewEntryForm from './NewEntryForm';
import ParticipantListing from './ParticipantListing';
import User from './User';

class App extends React.Component<any, any> {

    constructor(props: any) {
        super(props);
        this.state = {
            locations: null,
            cityCorps: null,
            designations: null,
            userDetails: null,
            apiLinks: {
                logout: "/logout",
                events: "/pdb/api/events",
                userDetails: "/pdb/user",
                newEvent: "/pdb/api/events/add",
                allParticipants: "/pdb/api/participants/byrole",
                pendingParticipants: "/pdb/api/participants/pending",
                listing: "/pdb/api/participants/byrole",
                saveParticipant: "/pdb/api/participants/save",
                allDivisions: "/location/api/divisions/all",
                cityCorporations: "/location/api/citycorporations/withdivision",
                committee: "/pdb/api/committees",
                partiesWithOrgs: "/pdb/api/parties/withOrgs",
                designations: "/pdb/api/designations",
                teams: "/teams",
                updateApprovalStatus: "/pdb/api/participants/update/approvals",
                approvals: "/pdb/api/approvals"
            }
        }
    }

    updateLocationTree(locations: any) {
        var updatedLocations:any = {};
        for (var ii in locations) {
            var location = locations[ii]
            var updatedLocation = {...location};
            if (location.locations !== null) {
                updatedLocation.locations = this.updateLocationTree(location.locations);
            }
            updatedLocations[location.id] = updatedLocation;
        }
        return updatedLocations;
    }

    updateCityCorporationTree(divisions: any) {
        var updatedCityCorpsTree:any = {};
        for (var ii in divisions) {
            var division:any = divisions[ii];
            var updatedCityCorps:any = {}
            for (var kk in division.citycorporations) {
                var cc = division.citycorporations[kk];
                updatedCityCorps[cc.id] = cc;
            }
            updatedCityCorpsTree[division.id] = {
                name: ii,
                id: division.id,
                citycorporations: updatedCityCorps
            }
            
        }
        return updatedCityCorpsTree;
    }

    componentDidMount() {
        fetch(this.state.apiLinks.allDivisions, { credentials: 'include' })
          .then(response => response.json())
          .then(json => { 
              this.setState({ locations: this.updateLocationTree(json) }) 
          });
        fetch(this.state.apiLinks.cityCorporations, { credentials: 'include' })
          .then(response => response.json())
          .then(json => { 
              this.setState({ cityCorps: this.updateCityCorporationTree(json) })
          });
        fetch(this.state.apiLinks.userDetails, { credentials: 'include' })
          .then(response => response.json())
          .then(json => { 
              this.setState({ userDetails: json });
          });
    }

    onLogout() {
        fetch(this.props.apiLinks.logout, {
            credentials: 'include',
            method: 'post',
        })
        .then(response => response.json())
        .then(json => {
            return <Redirect to="/" push />
         });
    }

    getParticipantListing(props:any) {
        return 
    }

    render() {
        var parent = this;
        return (
            <Router>
                <div className="App">
                    <Navbar expand="md" color="dark">
                        <NavbarBrand href="/">Participant Database</NavbarBrand>
                        <Nav className="ml-auto">
                            <NavItem>
                                <NavLink className="nav-link" to={this.state.apiLinks.logout} 
                                    onClick={this.onLogout}>logout <b>[ {this.state.userDetails !== null ? this.state.userDetails.name : ''}]</b>
                                </NavLink>
                            </NavItem>
                        </Nav>
                    </Navbar>
                    <br />
                    <Container fluid>
                        <Nav className="ml-center justify-content-center" tabs>
                            <NavItem>
                                <NavLink key="participantListing" activeClassName="active" className="nav-link" to="/pdb/all">Participants</NavLink>
                            </NavItem>
                            <NavItem>
                                <NavLink key="participantListing" activeClassName="active" className="nav-link" to="/pdb/pending">Pending Participants</NavLink>
                            </NavItem>
                            {this.state.userDetails !== null && this.state.userDetails.roles.indexOf("ROLE_DATA_ENTRY") > -1 &&
                            <NavItem>
                                <NavLink key="newParticipantDetails" activeClassName="active" className="nav-link" to="/pdb/create">New Participant</NavLink>
                            </NavItem>}
                        </Nav>
                        <br />
                        <div className="Body">
                            <Route path={"/pdb/all"} component={(props:any) => <ParticipantListing {...parent.state} {...props} />} />
                            <Route path={"/pdb/pending"} component={(props:any) => <ParticipantListing {...parent.state} {...props} pending={true} />} />
                            <Route path={"/pdb/create"} component={(props:any) => <NewEntryForm {...parent.state} {...props} /> }/>
                            <Route path={"/logout"} component={(props:any) => <User apiLinks={parent.state.apiLinks} {...props} />}/>
                        </div>
                    </Container>
                </div>
            </Router>
        );
    }
}

export default App;
