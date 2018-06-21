import * as React from 'react';

class MunicipalityView extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
    }

    public render() {
        if (this.props.municipalities == null) {
            return '-';
        }
        if (this.props.municipalityId === 0 || this.props.municipalityId === null || this.props.municipalityId === undefined) {
            return "-";
        }
        return this.props.municipalities[this.props.districtId][this.props.municipalityId].name;
    }
}

export default MunicipalityView;

