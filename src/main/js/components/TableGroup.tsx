import * as React from 'react';
import {Table, Row, Col, Dropdown, DropdownItem, DropdownMenu, DropdownToggle} from 'reactstrap';
import ApprovalToolBox from './ApprovalToolBox';

class TableGroup extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
    }

    renderApprovalToolBox(caption:any, field:any, hasAction:any, view?:any) {
        return <ApprovalToolBox caption={caption}
                                whichField={field}
                                withAction={hasAction}
                                source={this.props.source}
                                updateRejectedRow={this.props.updateRejectedRow}
                                rejected={this.props.getRejected()}
                                view={view || null} />
    }

    render() {
        return <Col md={this.props.size}>
                <Table size="sm" striped bordered className="smallTable">
                    <tbody>
                    {this.props.rows.map((elm:any) => {
                        return this.renderApprovalToolBox(elm[0], elm[1], elm[2], elm[3] || null);
                    })}
                    </tbody>
                </Table>
            </Col>
    }
}
export default TableGroup;

