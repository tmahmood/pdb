import * as React from 'react';
class UpazilaView extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
    }

    render() {
        return this.props.locations !== null && this.props.locations[this.props.divisionId]
                   .locations[this.props.districtId]
                   .locations[this.props.upazilaId]
                   .name;
    }
}

export default UpazilaView;

