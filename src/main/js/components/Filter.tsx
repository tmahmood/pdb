import * as moment from 'moment';
import { extendMoment } from 'moment-range';
import * as React from 'react';
import { Input, Button, Col, Row, Popover, PopoverBody, PopoverHeader } from 'reactstrap';
import ErrorBoundary from './ErrorBoundary';

import FilterRowSelect from './FilterRowSelect';

const rangeMoment = extendMoment(moment);

interface IFilterState {
    filters?: { [id: string]: any }
}

class Filter extends React.Component<any, IFilterState> {

    readonly state: IFilterState = {
        filters: JSON.parse(localStorage.getItem('filtering')) || {},
    };

    constructor(props: any) {
        super(props);
        this.state = {
            filters: this.props.selectedFilters || {}
        }
    }

    public updateFilter = (src: string, val: any) => {
        let filters = this.state.filters;
        filters[src] = val;
        localStorage.setItem('filtering', JSON.stringify(filters));
        this.props.updateFilters(filters);
    }

    public onTextFilterChange = (event: any) => {
        this.updateFilter(event.target.name, event.target.value);
    }

    public onDateFilterChange = (event: any) => {
        this.updateFilter(
            event.target.name,
            moment(event.target.value).valueOf() || ''
        );
    }

    public render() {
        const filters = this.props.selectedFilters;
        let districtUrls = [];
        let eventUrlWithDates =  this.props.apiLinks.events;
        var startDate = filters['eventDateStart'] != '' ? moment(filters['eventDateStart']).format('YYYY-MM-DD') : '';
        var endDate = filters['eventDateEnd'] != '' ? moment(filters['eventDateEnd']).format('YYYY-MM-DD') : '';
        if (startDate != '' && endDate != '') {
            eventUrlWithDates = `${this.props.apiLinks.events}/search/forDateRange?startDate=${startDate}&endDate=${endDate}`;
        }
        if(filters) {
            if (filters['divisions'] && this.state.filters['divisions'].length > 0) {
                let filterParent= this.state.filters['divisions'];
                districtUrls = filterParent.map((div: any) => {
                    return this.props.apiLinks['districtUrl'].replace('__division_id__', div['value'])
                });
            }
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
                                getOption={this.filterTeamOptions()}
                                placeholder="Select Team(s)" />
                        </Col>
                        <Col md={6}>
                            <Input name="phone" type="text"
                                uonChange={this.onTextFilterChange}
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
                                getOption={this.filterCommonOptions()}
                                placeholder="Select Org(s)"
                            />
                        </Col>
                    </Row>
                    <Row className="addSomeSpace">
                        <Col md={6}>
                            <FilterRowSelect
                                src="divisions" url={this.props.apiLinks.divisions}
                                value={this.state.filters['divisions']}
                                updateFilter={this.updateFilter}
                                getOption={this.filterDivisionOption()}
                                placeholder="Select Divisions"
                            />
                        </Col>
                        <Col md={6}>
                            <FilterRowSelect
                                src="districts" urls={districtUrls}
                                value={this.state.filters['districts']}
                                updateFilter={this.updateFilter}
                                getOption={this.filterDistrictOption()}
                                placeholder="Select Districts"
                            />
                        </Col>
                    </Row>
                    <Row className="addSomeSpace">
                        <Col md={12}>
                            <FilterRowSelect
                                src="committees" url={this.props.apiLinks.committee}
                                value={this.state.filters['committees']}
                                updateFilter={this.updateFilter}
                                getOption={this.filterCommonOptions()}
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
                                buildItems={this.buildGenderItems}
                                getOption={this.filterGenderOptions()}
                                placeholder="Select Gender"
                            />
                        </Col>
                        <Col md={6}>
                            <FilterRowSelect
                                notRemote={true}
                                src="approvalStatus"
                                value={this.state.filters['approvalStatus'] || ''}
                                updateFilter={this.updateFilter}
                                buildItems={this.buildApprovalOptions}
                                getOption={this.filterApprovalOptions()}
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

    private filterDivisionOption() {
        return (opt: any) => {
            return {
                label: opt.name,
                value: opt.divisionId,
            };
        };
    }

    private filterDistrictOption() {
        return (opt: any) => {
            return {
                label: opt.name,
                value: opt.districtId,
            };
        };
    }


    private filterCommonOptions() {
        return (opt: any) => {
            return {
                label: opt.name,
                value: opt.name,
            };
        };
    }

    private filterGenderOptions() {
        return (opt: any) => {
            return {
                label: opt,
                value: opt
            };
        };
    }

    private buildGenderItems() {
        return [
            "Male",
            "Female"
        ];
    }

    private filterApprovalOptions() {
        return (opt: any) => {
            return {
                label: opt[1],
                value: opt[0]
            };
        };
    }

    private buildApprovalOptions() {
        return [
            [0, "Rejected"],
            [1, "New"],
            [2, "Revised"],
            [3, "Team"],
            [4, "Final"],
        ];
    }


    private filterEventsOptions() {
        return (opt: any) => {
            return {
                label: opt.eventName,
                value: opt.eventName,
            };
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

