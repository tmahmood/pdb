import * as React from 'react';
import ReactTable from 'react-table';
import { Input, Button, Col, Row } from 'reactstrap';

type State = typeof initialState;
const initialState = {
    month: Date.now()
}

class Report extends React.Component<any, any> {
    readonly state: any = initialState;
    render() {
        return <Input type="date" value={this.state.month} />
    }

}
export default Report;

