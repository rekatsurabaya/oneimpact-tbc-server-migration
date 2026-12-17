import React, { Component } from 'react';
import Grid from '@material-ui/core/Grid';
import Homemenu from './HomeMenuList';

class Home extends Component {

	constructor(props) {
		super(props);
		this.state = {
			isLoading: false,
		}
	}

	render() {
		return (
			<div className="homemenu-page">
				<div>
					<Grid container spacing={3} className="gridcontainer">
						<Grid item xs={12} className="zero">
							<Homemenu></Homemenu>
						</Grid>
					</Grid>
				</div>
			</div>

		);
	}
}

export default Home;