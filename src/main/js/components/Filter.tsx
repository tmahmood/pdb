import * as moment from 'moment';
import { extendMoment } from 'moment-range';
import * as React from 'react';
import {Input, Button, Col, Row, Popover, PopoverBody, PopoverHeader } from 'reactstrap';
import ErrorBoundary from './ErrorBoundary';

import FilterRowSelect from './FilterRowSelect';

const rangeMoment = extendMoment(moment);

interface IFilterState {
    filters?: {[id:string]: any}
}

class Filter extends React.Component<any, IFilterState> {

    readonly state: IFilterState = {
        filters: JSON.parse(localStorage.getItem('filtering')) || {},
    };

    constructor(props: any) {
        super(props);
        this.updateFilter = this.updateFilter.bind(this);
        this.onTextFilterChange = this.onTextFilterChange.bind(this);
        this.onDateFilterChange = this.onDateFilterChange.bind(this);
        this.state = {
            filters: this.props.selectedFilters || {}
        }
    }

    public updateFilter(src: string, val: any) {
        const filters = this.state.filters;
        filters[src] = val;
        this.setState({ filters });
        localStorage.setItem('filtering', JSON.stringify(filters));
        this.props.updateFilters(filters);
    }

    public onTextFilterChange(event:any) {
        this.updateFilter(event.target.name, event.target.value);
    }

    public onDateFilterChange(event:any) {
        this.updateFilter(event.target.name, moment(event.target.value));
    }


    public render() {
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
                                getOption={this.filterTeamOptions()}
                                placeholder="Select Team(s)" />
                        </Col>
                        <Col md={6}>
                            <Input name="phone"
                                   type="text"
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
                                   value={this.state.filters['eventDateStart']}
                                   placeholder="Select Date/Start Date"
                            />
                        </Col>
                        <Col md={6}>
                            <Input name="eventDateEnd"
                                   type="date"
                                   onChange={this.onDateFilterChange} 
                                   value={this.state.filters['eventDateEnd']}
                                   placeholder="Select Date/End Date"
                            />
                        </Col>
                    </Row>
                    <Row className="addSomeSpace">
                        <Col md={12}>
                            <FilterRowSelect
                                src="events" url={this.props.apiLinks.events}
                                updateFilter={this.updateFilter}
                                value={this.state.filters['events']}
                                getOption={this.filterEventsOptions()}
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
                                getOption={this.filterOrganizationsOptions()}
                                placeholder="Select Org(s)"
                            />
                        </Col>
                    </Row>
                    <Row className="addSomeSpace">
                        <Col md={12}>
                            <FilterRowSelect
                                src="committees" url={this.props.apiLinks.committee}
                                value={this.state.filters['committees']}
                                updateFilter={this.updateFilter}
                                getOption={this.filterCommitteeOptions()}
                                placeholder="Select Committee(s)"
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

    private filterCommitteeOptions() {
        return (opt: any) => {
            return {
                label: opt.name,
                value: opt.name,
            };
        };
    }

    private filterOrganizationsOptions() {
        return (opt: any) => {
            return {
                label: opt.name,
                value: opt.name,
            };
        };
    }

    private filterEventsOptions() {
        return (opt: any) => {
            return {
                label: opt.eventName,
                value: opt.eventName,
            };
        };
    }

    private filterEventDateOptions() {
        return (opt: any) => {
            const beforeMonth = moment(opt).subtract(1, 'months').endOf("month");
            const afterMonth = moment(opt).add(1, 'months').startOf('month');
            return {
                label: opt,
                value: beforeMonth + ':' + afterMonth,
            };
        };
    }

    private filterEventBuildItems() {
        return () => {
            const range = rangeMoment.range(moment('2017-1-1'), moment());
            const rangeList = Array.from(range.by('month'));
            const monthList = rangeList.map(m => m.format('YYYY-MM'));
            return monthList;
        };
    }

    private filterTeamOptions() {
        return (opt: any) => {
            return {
                label: opt.teamName,
                value: opt.roleName
            };
        };
    }
}
export default Filter;

