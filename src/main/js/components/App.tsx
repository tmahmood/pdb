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
            userDetails: null,
            apiLinks: {
                logout: "/logout",
                userDetails: "/pdb/user",
                participantEdit: "/pdb/edit/",
                pendingParticipants: "/pdb/api/participants/pending",
                participantsByMonth: "/pdb/api/participants/search/forMonth",
                listing: "/pdb/api/participants/byrole",
                saveParticipant: "/pdb/api/participants/save",
                allDivisions: "/location/api/divisions/all",
                cityCorporations: "/location/api/citycorporations/withdivision",
                committee: "/pdb/api/committees",
                parties: "/pdb/api/parties",
                partiesWithOrgs: "/pdb/api/parties/withOrgs",
                orgs: "/pdb/api/parties/organizations",
                designations: "/pdb/api/designations",
                teams: "/api/teams",
                updateApprovalStatus: "/pdb/api/approvals/update",
                approvals: "/pdb/api/approvals",
                divisions: "/location/api/divisions",
                districts: "/location/api/districts",
                municipalities: '/location/api/municipalities',
                organizationUrl: '/pdb/api/parties/__party_id__/organizations',
                districtUrl: "/location/api/divisions/__division_id__/districts",
                upazilaUrl: "/location/api/districts/__district_id__/upazilas",
                municipalityUrl: "/location/api/districts/__district_id__/municipalities",
                cityCorpsUrl: '/location/api/divisions/__division_id__/citycorporations',
                unions: '/location/api/unions/',
                unionUrl: '/location/api/upazilas/__upazila_id__/unions',
                thanaUrl: '/location/api/districts/__district_id__/thanas',
                thanas: '/location/api/thanas',
                participantDelete: '/pdb/api/participants/',
                participantCreate: '/pdb/create',
                requiredConditions: '/pdb/api/requiredConditions/',
                events: '/pdb/api/events/',
                allOrgs: '/pdb/api/organizations/',
            }
        }
    }

    componentDidMount() {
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
                                    onClick={this.onLogout}>logout <b>[ {this.state.userDetails !== null ? this.state.userDetails.name : ''} ]</b>
                                </NavLink>
                            </NavItem>
                        </Nav>
                    </Navbar>
                    <br />
                    <Container fluid>
                        <Nav className="ml-center justify-content-center" tabs>
                            <NavItem>
                                <NavLink key="participantListing" activeClassName="active"
                                         className="nav-link" to="/pdb/monthly">Monthly</NavLink>
                            </NavItem>
                            <NavItem>
                                <NavLink key="participantListing" activeClassName="active"
                                         className="nav-link" to="/pdb/all">Participants</NavLink>
                            </NavItem>
                            <NavItem>
                                <NavLink key="participantListing" activeClassName="active"
                                         className="nav-link"
                                         to="/pdb/pending">Pending Participants</NavLink>
                            </NavItem>
                            {this.state.userDetails !== null &&
                                this.state.userDetails.roles.indexOf("ROLE_DATA_ENTRY") > -1 &&
                            <NavItem>
                                <NavLink key="newParticipantDetails"
                                         activeClassName="active"
                                         className="nav-link"
                                         to="/pdb/create">New Participant
                                </NavLink>
                            </NavItem>}
                        </Nav>
                        <br />
                        <div className="Body">
                            <Route path={"/pdb/monthly"}
                                   render={(props:any) => <ParticipantListing {...parent.state} showBy="monthly"
                                                               {...props} />} />
                            <Route path={"/pdb/all"}
                                   render={(props:any) => <ParticipantListing {...parent.state}
                                                               {...props} />} />
                            <Route path={"/pdb/pending"}
                                   render={(props:any) => <ParticipantListing {...parent.state}
                                                               {...props} pending={true} />} />
                            <Route path={"/pdb/create"}
                                    render={(props:any) => <NewEntryForm {...parent.state}
                                                                {...props} /> }/>
                            <Route path={"/logout"}
                                    render={(props:any) => <User apiLinks={parent.state.apiLinks}
                                                                {...props} />}/>
                            <Route path={"/pdb/edit/:id"}
                                    render={(props:any) => <NewEntryForm {...parent.state}
                                                                {...props} /> }/>
                        </div>
                    </Container>
                </div>
            </Router>
        );
    }
}

export default App;
