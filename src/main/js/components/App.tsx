import * as React from 'react';
import {RouteComponentProps, StaticContext} from 'react-router';
import {BrowserRouter as Router, NavLink, Redirect, Route} from 'react-router-dom';
import {Container, Nav, Navbar, NavbarBrand, NavItem} from 'reactstrap';

import NewEntryForm from './NewEntryForm';
import ParticipantListing from './ParticipantListing';
import User from './User';
import Reporting from './Report';

const BASE_URL = '';
const LOCATION_URL = '';
type State = typeof initialState;
const initialState = {
    apiLinks: {
        allDivisions: LOCATION_URL + "/api/divisions/all",
        allOrgs: BASE_URL + '/api/organizations/',
        allParticipants: BASE_URL + "/api/participants/",
        allPending: BASE_URL + "/api/participants/pending",
        approvals: BASE_URL + "/api/approvals",
        cityCorporations: LOCATION_URL + "/api/citycorporations/withdivision",
        cityCorpsUrl: LOCATION_URL + '/api/divisions/__division_id__/citycorporations',
        committee: BASE_URL + "/api/committees",
        designations: BASE_URL + "/api/designations",
        districtUrl: LOCATION_URL + "/api/divisions/__division_id__/districts",
        districts: LOCATION_URL + "/api/districts",
        divisions: LOCATION_URL + "/api/divisions",
        events: BASE_URL + '/api/events/',
        listing: BASE_URL + "/api/participants/byrole",
        listingTrash: LOCATION_URL + '/api/participants/trash',
        logout: BASE_URL + "/logout",
        markAllApproved: BASE_URL + "/api/participants/approveAll",
        municipalities: LOCATION_URL + '/api/municipalities',
        municipalityUrl: LOCATION_URL + "/api/districts/__district_id__/municipalities",
        organizationUrl: BASE_URL + '/api/parties/__party_id__/organizations',
        orgs: BASE_URL + "/api/parties/organizations",
        participantApprove: BASE_URL + '/api/participants/__participant_id__/good',
        participantCreate: BASE_URL + '/create',
        participantDelete: BASE_URL + '/api/participants/',
        participantEdit: BASE_URL + "/edit/",
        participantExportAll: BASE_URL + '/participants/export/all',
        participantExportPending: BASE_URL + '/participants/export/pending',
        parties: BASE_URL + "/api/parties",
        partiesWithOrgs: BASE_URL + "/api/parties/withOrgs",
        reporting: BASE_URL + '/api/participants/report',
        requiredConditions: BASE_URL + '/api/requiredConditions/',
        restoreParticipantUrl: LOCATION_URL + '/api/participants/__participant_id__/restore',
        saveParticipant: BASE_URL + "/api/participants/save",
        teams: BASE_URL + "/api/teams",
        teamReporting: BASE_URL + '/api/participants/teamReport',
        thanaUrl: LOCATION_URL + '/api/districts/__district_id__/thanas',
        thanas: LOCATION_URL + '/api/thanas',
        trashParticipantUrl: LOCATION_URL + '/api/participants/__participant_id__/trash',
        unionUrl: LOCATION_URL + '/api/upazilas/__upazila_id__/unions',
        unions: LOCATION_URL + '/api/unions/',
        upazilaUrl: LOCATION_URL + "/api/districts/__district_id__/upazilas",
        updateApprovalStatus: BASE_URL + "/api/approvals/update",
        userDetails: BASE_URL + "/user",
        visibilityConditions: BASE_URL + "/api/visibilityConditions",
    },
    userDetails: {
        name: "",
        roles: [""],
    },
    userDetailsLoading: true,
}

class App extends React.Component<any, State> {

    readonly state: any = initialState;

    public componentDidMount() {
        fetch(this.state.apiLinks.userDetails, { credentials: 'include' })
            .then(response => response.json())
            .then(json => {
                this.setState({
                    userDetails: json,
                    userDetailsLoading: false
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
                                    className="nav-link" to="/all">Participants</NavLink>
                            </NavItem>
                            <NavItem>
                                <NavLink key="participantListing" activeClassName="active"
                                    className="nav-link"
                                    to="/pending">Pending Participants</NavLink>
                            </NavItem>
                            <NavItem>
                                <NavLink key="report" activeClassName="active"
                                    className="nav-link"
                                    to="/report">Report</NavLink>
                            </NavItem>
                            <NavItem>
                                <NavLink key="trash" activeClassName="active"
                                         className="nav-link"
                                         to="/trash">Trash</NavLink>
                            </NavItem>
                            {this.state.userDetails && this.state.userDetails.roles.indexOf("ROLE_DATA_ENTRY") > -1 &&
                                <NavItem>
                                    <NavLink key="newParticipantDetails"
                                        activeClassName="active"
                                        className="nav-link"
                                        to="/create">New Participant
                                </NavLink>
                                </NavItem>}
                        </Nav>
                        <Nav className="ml-auto">
                            <NavItem>
                                <NavLink className="nav-link" to={this.state.apiLinks.logout}
                                    onClick={this.onLogout}>logout <b>[ {this.state.userDetails ? this.state.userDetails.name : ''} ]</b>
                                </NavLink>
                            </NavItem>
                        </Nav>
                    </Navbar>
                    <br />
                    <Container fluid={true}>
                        {this.state.userDetails &&
                            <div className="Body">
                                <Route path={"/all"}
                                    render={this.participantListingAll(parent)} />
                                <Route path={"/pending"}
                                    render={this.participantListingPending(parent)} />
                                <Route path={"/create"}
                                    render={this.newEntryForm(parent)} />
                                <Route path={"/report"}
                                    render={this.report(parent)} />
                                <Route path={"/trash"}
                                       render={this.trash(parent)}/>
                                <Route path={"/logout"}
                                    render={this.logoutLink(parent)} />
                                <Route path={"/edit/:id"}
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

    private report(parent: this): ((props: RouteComponentProps<any, StaticContext>) => React.ReactNode) | undefined {
        return (props: any) => <Reporting {...parent.state} {...props} />;
    }

    private newEntryForm(parent: this): ((props: RouteComponentProps<any, StaticContext>) => React.ReactNode) | undefined {
        return (props: any) => <NewEntryForm {...parent.state} {...props} />;
    }

    private trash(parent: this): ((props: RouteComponentProps<any, StaticContext>) => React.ReactNode) | undefined {
        return (props: any) => <ParticipantListing {...parent.state} {...props} trash={true}/>;
    }

    private participantListingPending(parent: this): ((props: RouteComponentProps<any, StaticContext>) => React.ReactNode) | undefined {
        return (props: any) => <ParticipantListing {...parent.state} {...props} pending={true} />;
    }

    private participantListingAll(parent: this): ((props: RouteComponentProps<any, StaticContext>) => React.ReactNode) | undefined {
        return (props: any) => <ParticipantListing {...parent.state} {...props} />;
    }
}

export default App;
