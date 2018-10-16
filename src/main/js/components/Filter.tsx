import * as moment from 'moment';
import { extendMoment } from 'moment-range';
import * as React from 'react';
import { Input, Button, Col, Row, Popover, PopoverBody, PopoverHeader } from 'reactstrap';
import ErrorBoundary from './ErrorBoundary';

import FilterRowSelect from './FilterRowSelect';
import {updateLocale} from "moment";
import RegionSelector from "./RegionSelector";

const rangeMoment = extendMoment(moment);

interface IFilterState {
    filters?: { [id: string]: any },
}

const LIST_OF_STATUS: any = [
    [0, "Rejected"],
    [1, "New"],
    [2, "Revised"],
    [3, "Team"],
    [4, "Final"],
];

class Filter extends React.Component<any, IFilterState> {

    readonly state: IFilterState = {
        filters: {},
    };

    constructor(props: any) {
        super(props);
        this.state = {
            filters: this.props.selectedFilters || {},
        };
    }

    public updateFilter = (src: string, val: any) => {
        let filters = this.state.filters;
        filters[src] = val;
        localStorage.setItem('filtering', JSON.stringify(filters));
        this.props.updateFilters(filters);
    };

    public onTextFilterChange = (event: any) => {
        this.updateFilter(event.target.name, event.target.value);
    };

    public onDateFilterChange = (event: any) => {
        this.updateFilter(
            event.target.name,
            moment(event.target.value).valueOf() || ''
        );
    };

    public render() {
        const filters = this.props.selectedFilters;
        let eventUrlWithDates =  this.props.apiLinks.events;
        let startDate = filters['eventDateStart'] != '' ? moment(filters['eventDateStart']).format('YYYY-MM-DD') : '';
        let endDate = filters['eventDateEnd'] != '' ? moment(filters['eventDateEnd']).format('YYYY-MM-DD') : '';
        if (startDate != '' && endDate != '') {
            eventUrlWithDates = `${this.props.apiLinks.events}/search/forDateRange?startDate=${startDate}&endDate=${endDate}`;
        }
        return <Popover isOpen={this.props.show}
            target={this.props.target}
            toggle={this.props.toggle}>
            <PopoverHeader>Select search filters</PopoverHeader>
            <PopoverBody>
                <div>
                    <Row>
                        <Col md={6}>
                            <FilterRowSelect
                                src="teams" url={this.props.apiLinks.teams}
                                updateFilter={this.updateFilter}
                                value={this.state.filters['teams']}
                                getOption={(opt: any) => { return {label: opt.teamName, value: opt.roleName}}}
                                placeholder="Select Team(s)" />
                        </Col>
                        <Col md={6}>
                            <Input name="phone" type="text"
                                onChange={this.onTextFilterChange}
                                value={this.state.filters['phone'] || ''}
                                placeholder="Phone"
                            />
                        </Col>
                    </Row>
                    <Row className="addSomeSpace">
                        <Col md={6}>
                            <Input name="eventDateStart"
                                type="date"
                                onChange={this.onDateFilterChange}
                                value={startDate}
                                placeholder="Select Date/Start Date"
                            />
                        </Col>
                        <Col md={6}>
                            <Input name="eventDateEnd"
                                type="date"
                                onChange={this.onDateFilterChange}
                                value={endDate}
                                placeholder="Select Date/End Date"
                            />
                        </Col>
                    </Row>
                    <Row className="addSomeSpace">
                        <Col md={12}>
                            <FilterRowSelect
                                src="events" url={eventUrlWithDates}
                                updateFilter={this.updateFilter}
                                value={this.state.filters['events']}
                                getOption={(opt: any) => { return {label: opt.eventName, value: opt.eventName, }}}
                                placeholder="Select Events(s)"
                            />
                        </Col>
                    </Row>
                    <Row className="addSomeSpace">
                        <Col md={12}>
                            <FilterRowSelect
                                src="organizations" url={this.props.apiLinks.allOrgs}
                                updateFilter={this.updateFilter}
                                value={this.state.filters['organizations']}
                                getOption={Filter.filterCommonOptions()}
                                placeholder="Select Org(s)"
                            />
                        </Col>
                    </Row>
                    <Row className="addSomeSpace">
                        <RegionSelector apiLinks={this.props.apiLinks} filters={this.state.filters}
                                        updateFilter={this.updateFilter}/>
                    </Row>
                    <Row className="addSomeSpace">
                        <Col md={12}>
                            <FilterRowSelect
                                src="committees" url={this.props.apiLinks.committee}
                                value={this.state.filters['committees']}
                                updateFilter={this.updateFilter}
                                getOption={Filter.filterCommonOptions()}
                                placeholder="Select Committee(s)"
                            />
                        </Col>
                    </Row>
                    <Row className="addSomeSpace">
                        <Col md={6}>
                            <FilterRowSelect
                                notRemote={true}
                                src="gender"
                                value={this.state.filters['gender'] || ''}
                                updateFilter={this.updateFilter}
                                buildItems={() => ["Male", "Female"]}
                                getOption={(opt: any) => {return { label: opt, value: opt }}}
                                placeholder="Select Gender"
                            />
                        </Col>
                        <Col md={6}>
                            <FilterRowSelect
                                notRemote={true}
                                src="approvalStatus"
                                value={this.state.filters['approvalStatus'] || ''}
                                updateFilter={this.updateFilter}
                                buildItems={() => { return LIST_OF_STATUS}}
                                getOption={(opt: any) => {return { label: opt[1], value: opt[0] }}}
                                placeholder="Select Approval Status"
                            />
                        </Col>
                    </Row>
                </div>
                <div className="addSomeSpace">
                    <Button onClick={this.props.onFilterApply}
                        color="success" size="sm">
                        Apply</Button>
                </div>
            </PopoverBody>
        </Popover>
    }

    private static filterCommonOptions() {
        return (opt: any) => {
            return {
                label: opt.name,
                value: opt.name,
            };
        };
    }
}
export default Filter;

