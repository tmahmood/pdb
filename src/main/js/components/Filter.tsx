import * as moment from 'moment';
import { extendMoment } from 'moment-range';
import * as React from 'react';
import { Button, Col, Row } from 'reactstrap';

import FilterRowSelect from './FilterRowSelect';

const rangeMoment = extendMoment(moment);


class Filter extends React.Component<any, any> {

    constructor(props: any) {
        super(props);
        this.state = {
            filters: {}
        }
        this.updateFilter = this.updateFilter.bind(this);
    }

    public updateFilter(src: string, val: any) {
        const filters = this.state.filters;
        filters[src] = val;
        this.setState({ filters });
        this.props.updateFilters(filters);
    }

    public render() {
        return <div>
            <Row>
                <Col md={2} sm={12}>
                    <FilterRowSelect
                        src="teams" url={this.props.apiLinks.teams}
                        updateFilter={this.updateFilter}
                        getOption={this.filterTeamOptions()}
                        placeholder="Select Team(s)" />
                </Col>
                <Col md={2} sm={12}>
                    <FilterRowSelect src="eventDate" notRemote={true}
                        updateFilter={this.updateFilter}
                        buildItems={this.filterEventBuildItems()}
                        getOption={this.filterEventDateOptions()}
                        placeholder="Select Month(s)"
                    />
                </Col>
                <Col md={3} sm={12}>
                    <FilterRowSelect
                        src="events" url={this.props.apiLinks.events}
                        updateFilter={this.updateFilter}
                        getOption={this.filterEventsOptions()}
                        placeholder="Select Events(s)"
                    />
                </Col>
                <Col md={3} sm={12}>
                    <FilterRowSelect
                        src="organizations" url={this.props.apiLinks.allOrgs}
                        updateFilter={this.updateFilter}
                        getOption={this.filterOrganizationsOptions()}
                        placeholder="Select Organizations(s)"
                    />
                </Col>
                <Col md={2} sm={12}>
                    <FilterRowSelect
                        src="committees" url={this.props.apiLinks.committee}
                        updateFilter={this.updateFilter}
                        getOption={this.filterCommitteeOptions()}
                        placeholder="Select Committee(s)"
                    />
                </Col>
            </Row>
            <Row className="addSomeSpace" />
            <div className="addSomeSpace">
                <Button onClick={this.props.onFilterApply} color="success" size="sm">Apply Filter</Button>
            </div>
        </div>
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

