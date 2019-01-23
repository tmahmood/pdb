import * as React from 'react';
import { Col, Table } from 'reactstrap';

import ApprovalToolBox from './ApprovalToolBox';

class TableGroup extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
    }

    public renderApprovalToolBox(caption: any, field: any, hasAction: any, view?: any) {
        return <ApprovalToolBox caption={caption}
                                whichField={field}
                                withAction={hasAction}
                                source={this.props.source}
                                updateRejectedRow={this.props.updateRejectedRow}
                                rejected={this.props.rejected}
                                approvals={this.props.approvals}
                                view={view || null}/>
    }

    public render() {
        let clName:string = "smallTable";
        if(this.props.fixedSize) {
            clName += " fixedSizeTable";
        }
        return <Col md={this.props.size}>
            <Table size="sm" striped={true} bordered={true} className={clName}>
                <tbody>
                    {this.props.rows && this.props.rows.map((elm: any) => {
                        return this.renderApprovalToolBox(elm[0], elm[1], elm[2], elm[3] || null);
                    })}
                </tbody>
            </Table>
        </Col>
    }
}
export default TableGroup;

