import * as React from 'react';
import {Col, FormGroup, Label, Input} from 'reactstrap';
import {Card, CardBody, CardHeader} from 'reactstrap';

class LocationSelector extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
        this.handleDivisionChange = this.handleDivisionChange.bind(this);
        this.handleDistrictChange = this.handleDistrictChange.bind(this);
        this.handleUpazilaChange = this.handleUpazilaChange.bind(this);
        this.handleFieldChanges = this.handleFieldChanges.bind(this);
        this.handleRadioBox = this.handleRadioBox.bind(this);
        this.state = {  
            division_selected: null,
            district_selected: null,
            upazila_selected: null,
            munacipality: 0
        }
    }


    handleRadioBox(event: any) {
        if (event.target.value === "mp") {
            this.setState({ munacipality: "mp" });
            this.props.updateCurrentFieldWithValue('participantCityCorporation', null);
        } else {
            this.setState({ munacipality: "cc" });
            this.props.updateCurrentFieldWithValue('participantMunicipality', null);
        }
    }

    handleFieldChanges(event: any) {
        this.props.updateCurrentFieldWithValue(event.target.name, event.target.value);
    }

    handleUpazilaChange(event: any) {
        var upazila_id = this.props.locations[this.state.division_selected].locations[this.state.district_selected].locations[event.target.value].id;
        this.setState({
            upazila_selected: event.target.value
        });

        this.props.updateCurrentFieldWithValue(event.target.name, upazila_id);
    }

    handleDivisionChange(event: any) {
        this.setState({ division_selected: event.target.value });
        var divisionId = this.props.locations[event.target.value].id;
        this.props.updateCurrentFieldWithValue(event.target.name, divisionId * 1);
    }

    handleDistrictChange(event: any) {
        this.setState({ district_selected: event.target.value });
        var districtId = this.props.locations[this.state.division_selected].locations[event.target.value].id;
        this.props.updateCurrentFieldWithValue(event.target.name, districtId * 1);
    }

    render() {
        var divs = [<option key="div_unknown">-- Select Division --</option>];
        var districts = [<option key="dis_unknown">--- SELECT DIVISION FIRST ---</option>];
        for (var loc_id in this.props.locations) {
            var location = this.props.locations[loc_id];
            divs.push(<option value={loc_id} key={location.name + location.id}>{location.name}</option>)
        }
        if (this.state.division_selected !== null) {
            var lst_districts = this.props.locations[this.state.division_selected].locations;
            for (var ii in lst_districts) {
                location = lst_districts[ii];
                districts.push(<option value={ii} key={location.name + location.id}>{location.name}</option>)
            }
        }
        return (
        <Card>
            <CardHeader>Organization Location</CardHeader>
            <CardBody>
                <FormGroup row>
                    <Col md={6}>
                        <Label for="participantDivision">Divisions</Label>
                        <Input type="select" name="participantDivision" id="participantDivision" value={this.state.division_selected || undefined}
                               placeholder="Select Division" onChange={this.handleDivisionChange}>
                            {divs}
                        </Input>
                    </Col>
                    <Col md={6}>
                        <Label for="participantDistrict">Districts</Label>
                        <Input type="select" name="participantDistrict" id="participantDistrict" placeholder="Select Division first"
                                value={this.state.district_selected || undefined}
                                onChange={this.handleDistrictChange}>
                            {districts}
                        </Input>
                    </Col>
                </FormGroup>
                {this.renderPartySpecificLocationDetails()}
            </CardBody>
        </Card>);
    }

    renderPartySpecificLocationDetails() {
        if (this.props.current.participantPartyAffliation === null || this.props.current.participantPartyAffliation === 'NonParty') {
            return;
        }
        var upazilas = [<option key="upz_sel_def" value="N/A">Not available</option>];
        if (this.state.district_selected !== null) {
            var lst_upazilas = this.props.locations[this.state.division_selected].locations[this.state.district_selected].locations;
            for (var ii in lst_upazilas) {
                var location = lst_upazilas[ii];
                upazilas.push(<option value={ii} key={location.name + ii}>{location.name}</option>)
            }
        }
        return (
            <div>
                <FormGroup>
                    <Label for="participantUpazila">Upazila</Label>
                    <Input type="select" name="participantUpazila" id="participantUpazila" value={this.state.upazila_selected || undefined}
                            onChange={this.handleUpazilaChange}>
                        {upazilas}
                    </Input>
                </FormGroup>
                <FormGroup row>
                    <Col md={6}>
                        <Label check>
                            <Input type="radio" value="mp" name="radioMCChoice" onChange={this.handleRadioBox} /> Munacipality
                        </Label>
                    </Col>
                    <Col md={6}>
                        <Label check>
                            <Input type="radio" value="cc" name="radioMCChoice" onChange={this.handleRadioBox} /> City Corporation
                        </Label>
                    </Col>
                </FormGroup>
                <FormGroup>
                    {this.state.munacipality === 'cc' && 
                        <Input type="select" name="participantCityCorporation" id="participantCityCorporation" 
                                value={this.props.current.participantCityCorporation}
                                onChange={this.handleFieldChanges}>
                            {this.state.division_selected !== null && this.renderCityCorpSelector()}
                        </Input>}
                    {this.state.munacipality === 'mp' && <Input type="text" name="participantMunicipality" 
                            id="participantMunicipality" value={this.props.current.participantMunicipality}
                            onChange={this.handleFieldChanges} />}
                </FormGroup>
                <FormGroup>
                    <Label for="participantUnionWard">Union / Word</Label>
                    <Input type="text" name="participantUnionWard" id="participantUnionWard"
                            onChange={this.handleFieldChanges} />
                </FormGroup>
            </div>
        );
    }

    renderCityCorpSelector() {
        var opts = [ <option>-- SELECT IF REQUIRED --</option> ]
        for (var ii in this.props.cityCorps[this.state.division_selected].citycorporations) {
            var e = this.props.cityCorps[this.state.division_selected].citycorporations[ii]
            opts.push(<option value={e.id} key={'cityCorps' + ii}>{e.name}</option>);
        }
        return opts;
    }

}

                    
export default LocationSelector;
