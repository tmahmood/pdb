import * as React from 'react';
import ReactTable from 'react-table';
import {Button, ButtonGroup, Col, Input, Row} from 'reactstrap';

interface ISearchState {
    searchString: any,
}


const initialState = {
    searchString: localStorage.getItem("search") || ''
}

class SearchByAnything extends React.Component<any, ISearchState> {

    readonly state: ISearchState = initialState;

    private doSearch = (ev: any) => {
        if(this.state.searchString !== '' && this.state.searchString !== undefined) {
            localStorage.setItem("search", this.state.searchString);
            this.props.setSearchString(this.state.searchString);
        }
    };

    private onSearchFieldChange = (ev: any) => {
        this.setState({
            searchString: ev.target.value
        })
    }

    render() {
        return <Row id="SearchField">
            <Col md={8}>
                <Input type="text" name="searchString"
                       onChange={this.onSearchFieldChange}
                       onBlur={this.onSearchFieldChange}
                       value={this.state.searchString || ''}
                       placeholder="Search by anything"/>
            </Col>
            <Col md={4}>
                <Button onClick={this.doSearch} color="success">
                    <i className="fas fa-search"/>{' '}Search
                </Button>
            </Col>
        </Row>
    }

}

export default SearchByAnything;
