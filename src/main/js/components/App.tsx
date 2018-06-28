import * as React from 'react';
import { RouteComponentProps, StaticContext } from 'react-router';
import { BrowserRouter as Router, NavLink, Redirect, Route } from 'react-router-dom';
import { Container, Nav, Navbar, NavbarBrand, NavItem } from 'reactstrap';

import NewEntryForm from './NewEntryForm';
import ParticipantListing from './ParticipantListing';
import User from './User';

const BASE_URL = '';

class App extends React.Component<any, any> {

    constructor(props: any) {
        super(props);
        this.setState({
            apiLinks: {
                allDivisions: BASE_URL + "/location/api/divisions/all",
                allOrgs: BASE_URL + '/pdb/api/organizations/',
                allParticipants: BASE_URL + "/pdb/api/participants/",
                allPending: BASE_URL + "/pdb/api/participants/pending",
                approvals: BASE_URL + "/pdb/api/approvals",
                cityCorporations: BASE_URL + "/location/api/citycorporations/withdivision",
                cityCorpsUrl: BASE_URL + '/location/api/divisions/__division_id__/citycorporations',
                committee: BASE_URL + "/pdb/api/committees",
                designations: BASE_URL + "/pdb/api/designations",
                districtUrl: BASE_URL + "/location/api/divisions/__division_id__/districts",
                districts: BASE_URL + "/location/api/districts",
                divisions: BASE_URL + "/location/api/divisions",
                events: BASE_URL + '/pdb/api/events/',
                listing: BASE_URL + "/pdb/api/participants/byrole",
                logout: BASE_URL + "/logout",
                markAllApproved: BASE_URL + "/pdb/api/participants/approveAll",
                municipalities: BASE_URL + '/location/api/municipalities',
                municipalityUrl: BASE_URL + "/location/api/districts/__district_id__/municipalities",
                organizationUrl: BASE_URL + '/pdb/api/parties/__party_id__/organizations',
                orgs: BASE_URL + "/pdb/api/parties/organizations",
                participantApprove: BASE_URL + '/pdb/api/participants/__participant_id__/good',
                participantCreate: BASE_URL + '/pdb/create',
                participantDelete: BASE_URL + '/pdb/api/participants/',
                participantEdit: BASE_URL + "/pdb/edit/",
                parties: BASE_URL + "/pdb/api/parties",
                partiesWithOrgs: BASE_URL + "/pdb/api/parties/withOrgs",
                requiredConditions: BASE_URL + '/pdb/api/requiredConditions/',
                saveParticipant: BASE_URL + "/pdb/api/participants/save",
                teams: BASE_URL + "/api/teams",
                thanaUrl: BASE_URL + '/location/api/districts/__district_id__/thanas',
                thanas: BASE_URL + '/location/api/thanas',
                unionUrl: BASE_URL + '/location/api/upazilas/__upazila_id__/unions',
                unions: BASE_URL + '/location/api/unions/',
                upazilaUrl: BASE_URL + "/location/api/districts/__district_id__/upazilas",
                updateApprovalStatus: BASE_URL + "/pdb/api/approvals/update",
                userDetails: BASE_URL + "/pdb/user",
            },
            userDetails: null,
            userDetailsLoading: true,
        });
    }

    public componentDidMount() {
        fetch(this.state.apiLinks.userDetails, { credentials: 'include' })
            .then(response => response.json())
            .then(json => {
                this.setState({
                    userDetails: json,
                    userDetailsloading: false
                });
            });
    }

    public onLogout() {
        fetch(this.props.apiLinks.logout, {
            credentials: 'include',
            method: 'post',
        })
            .then(response => response.json())
            .then(json => {
                return <Redirect to="/" push={true} />
            });
    }

    public getParticipantListing(props: any) {
        return
    }

    public render() {
        const parent = this;
        return (
            <Router>
                <div className="App">
                    <Navbar expand="sm" color="dark">
                        <NavbarBrand href="/">Participant Database</NavbarBrand>
                        <Nav className="ml-auto">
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
                        <Nav className="ml-auto">
                            <NavItem>
                                <NavLink className="nav-link" to={this.state.apiLinks.logout}
                                    onClick={this.onLogout}>logout <b>[ {this.state.userDetails !== null ? this.state.userDetails.name : ''} ]</b>
                                </NavLink>
                            </NavItem>
                        </Nav>
                    </Navbar>
                    <br />
                    <Container fluid={true}>
                        {this.state.userDetails &&
                            <div className="Body">
                                <Route path={"/pdb/all"}
                                    render={this.participantListingAll(parent)} />
                                <Route path={"/pdb/pending"}
                                    render={this.participantListingPending(parent)} />
                                <Route path={"/pdb/create"}
                                    render={this.newEntryForm(parent)} />
                                <Route path={"/logout"}
                                    render={this.logoutLink(parent)} />
                                <Route path={"/pdb/edit/:id"}
                                    render={this.editParticipant(parent)} />
                            </div>}
                    </Container>
                </div>
            </Router>
        );
    }

    private editParticipant(parent: this): ((props: RouteComponentProps<any, StaticContext>) => React.ReactNode) | undefined {
        return (props: any) => <NewEntryForm {...parent.state} {...props} />;
    }

    private logoutLink(parent: this): ((props: RouteComponentProps<any, StaticContext>) => React.ReactNode) | undefined {
        return (props: any) => <User apiLinks={parent.state.apiLinks} {...props} />;
    }

    private newEntryForm(parent: this): ((props: RouteComponentProps<any, StaticContext>) => React.ReactNode) | undefined {
        return (props: any) => <NewEntryForm {...parent.state} {...props} />;
    }

    private participantListingPending(parent: this): ((props: RouteComponentProps<any, StaticContext>) => React.ReactNode) | undefined {
        return (props: any) => <ParticipantListing {...parent.state} {...props} pending={true} />;
    }

    private participantListingAll(parent: this): ((props: RouteComponentProps<any, StaticContext>) => React.ReactNode) | undefined {
        return (props: any) => <ParticipantListing {...parent.state} {...props} />;
    }
}

export default App;
