import * as React from 'react';
import Select from 'react-select';
import {Col} from "reactstrap";

interface IRegionSelector {
    divisions?: any[],
    districts?: any[],

}

class RegionSelector extends React.Component<any, IRegionSelector> {

    readonly state: IRegionSelector = {
        divisions: [],
        districts: [],
    };

    public updateDistrictSelection = (val: any) => {
        let districtUrls = val.map((div: any) => {
            return this.props.apiLinks['districtUrl'].replace('__division_id__', div['value'])
        });
        localStorage.setItem("districtUrls", JSON.stringify(districtUrls));
        this.loadDistricts(districtUrls);
        this.props.updateFilter('divisions', val);
    };

    public componentDidMount() {
        fetch(this.props.apiLinks.divisions, {credentials: "include"})
            .then(response => response.json())
            .then(json => {
                let divisions = json._embedded['divisions'].map((opt: any) => {
                    return {label: opt.name, value: opt.divisionId}
                });
                this.setState({divisions: divisions});
            });
        if(this.props.filters.divisions !== undefined) {
            let districtUrls = this.props.filters.divisions.map((div: any) => {
                return this.props.apiLinks['districtUrl'].replace('__division_id__', div['value'])
            });
            this.loadDistricts(districtUrls);
        }
    }

    public render() {
        return <React.Fragment>
            <Col md={6}>
                <Select isMulti={true} onChange={this.updateDistrictSelection} options={this.state.divisions}
                        placeholder={this.props.placeholder} value={this.props.filters.divisions}
                        hideSelectedOptions={true}/></Col>
            <Col md={6}>
                <Select isMulti={true} onChange={(value: any) => this.props.updateFilter('districts', value)}
                        options={this.state.districts} placeholder={this.props.placeholder}
                        value={this.props.filters.districts} hideSelectedOptions={true}/></Col>
        </React.Fragment>

    }

    private loadDistricts(districtUrls: any) {
        this.setState(
            {districts: []},
            () => {
                districtUrls.map((url: string) => {
                    fetch(url, {credentials: "include"})
                        .then(response => response.json())
                        .then(json => {
                            let items: any = this.state.districts;
                            items = items.concat(json._embedded['districts'].map((opt: any) => {
                                return {label: opt.name, value: opt.districtId}
                            }));
                            this.setState({districts: items}, this.clearDistrictOfRemovedDivisions)
                        });
                });
            }
        );
    }

    private clearDistrictOfRemovedDivisions() {
        if(this.props.filters.districts !== undefined) {
            let selectedDistricts: any = this.props.filters.districts;
            let arr = selectedDistricts.filter((dis: any) => {
                return this.state.districts.some(ds => ds.value == dis.value);
            });
            this.props.updateFilter('districts', arr);
        }
    }
}

export default RegionSelector;
