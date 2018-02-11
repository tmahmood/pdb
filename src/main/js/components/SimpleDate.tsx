import * as React from 'react';

class SimpleDate extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
    }

    render(){
        var date: any = new Date(this.props.date)
        return date.toDateString();
    }
}
export default SimpleDate;


