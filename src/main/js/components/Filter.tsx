import * as React from 'react';
import { Button, Row, Col } from 'reactstrap';

class Filter extends React.Component<any, any> {
    createFilter(filter: any): any {
        return <Row>
            <Col md="10">
                <input type="text" name={filter.name} value={filter.value} />
            </Col>
            <Col md="2">
                <Button onClick={this.handleRemoveFilter} color="danger">Remove</Button>
            </Col>
        </Row>
    }

    handleRemoveFilter(event: any) {
        throw new Error("Method not implemented.");
    }

    constructor(props: any) {
        super(props);
        this.state = {}
        this.handleFilterAdd = this.handleFilterAdd.bind(this);
        this.handleRemoveFilter = this.handleRemoveFilter.bind(this);
    }

    handleFilterAdd(event: any): any {
    }

    render() {
        var filters = this.props.filters.map((filter: any) => {
            this.createFilter(filter)
        });
        return <div>
            {filters}
            <Button onClick={this.handleFilterAdd} color="success">Add Filter</Button>
        </div>;
    }
}
export default Filter;

