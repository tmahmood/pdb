import * as React from 'react';
import {Button, FormGroup, Label, Input, Alert} from 'reactstrap';
import {Col, Card, CardBody, CardHeader} from 'reactstrap';
import Select from 'react-select';
import {Creatable as Creatable} from 'react-select';

import PartyMemberForm from './PartyMemberForm';
import DesignationSelector from './DesignationSelector';
import PartySelector from './PartySelector';
import OrganizationSelector from './OrganizationSelector';

class PartyDetails extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
        this.state = {
            parties: null
        }
    }

    componentDidMount() {
        fetch(this.props.apiLinks.partiesWithOrgs, { credentials: 'include' })
          .then(response => response.json())
          .then(json => { 
              this.setState({ parties: json }); 
          });
    }
    
    render() {
        var nonParty: any = this.props.current.participantPartyAffliation === null || this.props.current.participantPartyAffliation === 'NonParty';
        return (
            <FormGroup>
                <Card>
                    <CardHeader><Label for="participantOrganization">Organization Details</Label></CardHeader>
                    <CardBody>
                        <FormGroup row>
                            <Col md={6} sm={12}>
                                <PartySelector {...this.props} parties={this.state.parties} />
                            </Col>
                            <Col md={6} sm={12}>
                                <FormGroup>
                                    <OrganizationSelector {...this.props} parties={this.state.parties} />
                                </FormGroup>
                            </Col>
                            <Col md={6} sm={12}>
                                <DesignationSelector {...this.props} parties={this.state.parties} />
                            </Col>
                            {nonParty || 
                            <Col md={6} sm={12}>
                                <FormGroup>
                                    <PartyMemberForm {...this.props} parties={this.state.parties} />
                                </FormGroup>
                            </Col>}
                        </FormGroup>
                    </CardBody>
                </Card>
            </FormGroup>
        )
    }
}

export default PartyDetails;
