import * as React from 'react';
import {Table, Row, Col, Dropdown, DropdownItem, DropdownMenu, DropdownToggle} from 'reactstrap';
import ApprovalToolBox from './ApprovalToolBox';

class TableGroup extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
    }

    renderApprovalToolBox(elm:any) {
        return <ApprovalToolBox caption={elm[0]}
                                whichField={elm[1]}
                                withAction={elm[2]}
                                update={this.props.handleUpdate}
                                rejected={this.props.getRejected()}
                                view={elm.length > 3 ? elm[3] : null} />
    }

    render() {
        return <Col md={this.props.size}>
                <Table size="sm" striped bordered className="smallTable">
                    <tbody>
                    {this.props.rows.map((elm:any) => {
                        return this.renderApprovalToolBox(elm);
                    })}
                    </tbody>
                </Table>
            </Col>
    }
}
export default TableGroup;

