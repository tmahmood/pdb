import * as React from 'react';
import Select from 'react-select';

interface IFilterRowSelectState {
    value?: [any]
    items?: [any]
}

class FilterRowSelect extends React.Component<any, IFilterRowSelectState> {

    readonly state: IFilterRowSelectState = {};

    constructor(props: any) {
        super(props);
        this.handleSelectChange = this.handleSelectChange.bind(this);
        this.state = {
            value: props.value || {}
        }
    }

    public componentWillMount() {
        const parent = this;
        if (this.props.notRemote) {
            const listing = this.props.buildItems();
            this.setState({
               items: listing.map((v:any) => parent.props.getOption(v))
            });
            return;
        }
        fetch(this.props.url, { credentials: 'include' })
            .then((response: any) => {
                return response.json();
            })
            .then(json => {
                const items = json._embedded[parent.props.src].map((item: any) => {
                    return parent.props.getOption(item);
                });
                this.setState({
                    items
                })
            });
    }

    public handleSelectChange(value:any) {
        this.setState({ value });
        if('value' in value) {
            this.props.updateFilter(this.props.src, value.value);
        } else  {
            this.props.updateFilter(this.props.src, value);
        }
    }

    public render() {
        return <Select multi={true} onChange={this.handleSelectChange} options={this.state.items}
                placeholder={this.props.placeholder} value={this.state.value} removeSelected={true}
        />

    }
}
export default FilterRowSelect;
