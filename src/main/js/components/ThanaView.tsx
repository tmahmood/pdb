import * as React from 'react';

class ThanaView extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
    }

    public render() {
        if (this.props.thanas == null) {
            return '-';
        }
        if (this.props.thanaId === 0 || this.props.thanaId === null || this.props.thanaId === undefined) {
            return "-";
        }
        return this.props.thanas[this.props.districtId][this.props.thanaId].name;
    }
}

export default ThanaView;

