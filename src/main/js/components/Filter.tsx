import * as React from 'react';
import { Table, Button, Row, Col } from 'reactstrap';
import FilterRow from './FilterRow';
import FilterRowSelect from './FilterRowSelect';
import ErrorBoundary from './ErrorBoundary';
import * as moment from 'moment';
import {extendMoment} from 'moment-range';

const rangeMoment = extendMoment(moment);


class Filter extends React.Component<any, any> {

    constructor(props: any) {
        super(props);
        this.state = {
            filters: {}
        }
        this.updateFilter = this.updateFilter.bind(this);
    }

    updateFilter(src: string, val: any) {
        var filters = this.state.filters;
        filters[src] = val;
        this.setState({ filters });
        this.props.updateFilters(filters);
    }

    render() {
        return <div>
            <Row>
                <Col md={2} sm={12}>
                    <FilterRowSelect
                        src="teams" url={this.props.apiLinks.teams}
                        updateFilter={this.updateFilter}
                        getOption={(opt: any) => {
                            return {
                                label: opt.teamName,
                                value: opt.roleName
                            }
                        }}
                        placeholder="Select Team(s)" />
                </Col>
                <Col md={2} sm={12}>
                    <FilterRowSelect src="eventDate" notRemote
                        updateFilter={this.updateFilter}
                        buildItems={() => {
                            const range = rangeMoment.range(moment('2017-1-1'), moment());
                            const rangeList = Array.from(range.by('month'));
                            const monthList = rangeList.map(m => m.format('YYYY-MM'));
                            return monthList;
                        }}
                        getOption={(opt: any) => {
                            const beforeMonth = moment(opt).subtract(1, 'months').endOf("month");
                            const afterMonth = moment(opt).add(1, 'months').startOf('month');
                            return {
                                value: beforeMonth + ':' + afterMonth,
                                label: opt
                            }
                        }}
                        placeholder="Select Month(s)"
                    />
                </Col>
                <Col md={3} sm={12}>
                    <FilterRowSelect
                        src="events" url={this.props.apiLinks.events}
                        updateFilter={this.updateFilter}
                        getOption={(opt: any) => {
                            return {
                                value: opt.eventName,
                                label: opt.eventName
                            }
                        }}
                        placeholder="Select Events(s)"
                    />
                </Col>
                <Col md={3} sm={12}>
                    <FilterRowSelect
                        src="organizations" url={this.props.apiLinks.allOrgs}
                        updateFilter={this.updateFilter}
                        getOption={(opt: any) => {
                            return {
                                value: opt.name,
                                label: opt.name
                            }
                        }}
                        placeholder="Select Organizations(s)"
                    />
                </Col>
                <Col md={2} sm={12}>
                    <FilterRowSelect
                        src="committees" url={this.props.apiLinks.committee}
                        updateFilter={this.updateFilter}
                        getOption={(opt: any) => {
                            return {
                                value: opt.name,
                                label: opt.name
                            }
                        }}
                        placeholder="Select Committee(s)"
                    />
                </Col>
            </Row>
            <Row className="addSomeSpace">
            </Row>
            <div className="addSomeSpace">
                <Button onClick={this.props.onFilterApply} color="success" size="sm">Apply Filter</Button>
            </div>
        </div>
    }
}
export default Filter;

