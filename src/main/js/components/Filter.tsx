import * as React from 'react';
import { Table, Button, Row, Col } from 'reactstrap';
import FilterRow from './FilterRow';

class Filter extends React.Component<any, any> {

    constructor(props: any) {
        super(props);
        this.state = {
            filters: []
        }
        this.handleFilterAdd = this.handleFilterAdd.bind(this);
        this.handleRemoveFilter = this.handleRemoveFilter.bind(this);
    }

    handleRemoveFilter(event: any) {
        throw new Error("Method not implemented.");
    }

    handleFilterAdd(event: any): any {
        var filters = this.state.filters;
        filters.push(<FilterRow />);
        this.setState({
            filters: filters
        });
    }

    render() {
        var filterWidgets: any = this.state.filters.map((filter: any) => {
            return <FilterRow filter={filter} />
        });
        return <div>
            <Table striped size="sm">
                <tbody>
                    {filterWidgets}
                </tbody>
            </Table>
            <Button onClick={this.handleFilterAdd} color="success">Add Filter</Button>
        </div>
    }
}
export default Filter;

