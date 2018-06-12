import * as React from 'react';
import { Table, Button, Row, Col } from 'reactstrap';
import FilterRow from './FilterRow';
import FilterRowSelect from './FilterRowSelect';
import ErrorBoundary from './ErrorBoundary';


class Filter extends React.Component<any, any> {

    constructor(props: any) {
        super(props);
        this.state = {
            filters: {}
        }
        this.handleFilterApply = this.handleFilterApply.bind(this);
        this.updateFilter = this.updateFilter.bind(this);
    }

    updateFilter(src: string, val: any) {
        var filters = this.state.filters;
        filters[src] = val;
        this.setState({ filters });
        this.props.updateFilter(filters);
    }


    handleFilterApply(event: any) {
    }

    render() {
        return <div>
            <Table striped size="sm">
                <tbody>
                    <tr>
                        <td>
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
                        </td>
                        <td>
                            <FilterRowSelect
                                src="events" url={this.props.apiLinks.events}
                                updateFilter={this.updateFilter}
                                getOption={(opt: any) => {
                                    return {
                                        value: opt._links.self['href'],
                                        label: opt.eventName + " - " + opt.eventDate
                                    }
                                }}
                                placeholder="Select Events(s)"
                            />
                        </td>
                        <td>
                            <FilterRowSelect
                                src="organizations" url={this.props.apiLinks.allOrgs}
                                updateFilter={this.updateFilter}
                                getOption={(opt: any) => {
                                    return {
                                        value: opt.organizationId,
                                        label: opt.name
                                    }
                                }}
                                placeholder="Select Organizations(s)"
                            />
                        </td>
                        <td>
                            <FilterRowSelect
                                src="committees" url={this.props.apiLinks.committee}
                                updateFilter={this.updateFilter}
                                getOption={(opt: any) => {
                                    return {
                                        value: opt._links.self['href'],
                                        label: opt.name
                                    }
                                }}
                                placeholder="Select Committee(s)"
                            />
                        </td>
                    </tr>
                </tbody>
            </Table>
            <Button onClick={this.handleFilterApply} color="success" size="sm">Apply Filter</Button>
        </div>
    }
}
export default Filter;

