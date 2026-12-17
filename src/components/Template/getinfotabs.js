import React from 'react';
import PropTypes from 'prop-types';
import { makeStyles } from '@material-ui/core/styles';
import AppBar from '@material-ui/core/AppBar';
import Tabs from '@material-ui/core/Tabs';
import Tab from '@material-ui/core/Tab';
import Typography from '@material-ui/core/Typography';
import Box from '@material-ui/core/Box';
import Grid from '@material-ui/core/Grid';
import imgUrl from '../../assets/images/imageUrl';
import ChevronRightIcon from '@material-ui/icons/ChevronRight';
import RemoveIcon from '@material-ui/icons/Remove';
import FavoriteBorderIcon from '@material-ui/icons/FavoriteBorder';
import ChatBubbleOutlineIcon from '@material-ui/icons/ChatBubbleOutline';

function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box p={0}>
          <Typography>{children}</Typography>
        </Box>
      )}
    </div>
  );
}

TabPanel.propTypes = {
  children: PropTypes.node,
  index: PropTypes.any.isRequired,
  value: PropTypes.any.isRequired,
};

function a11yProps(index) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`,
  };
}

const useStyles = makeStyles((theme) => ({
  root: {
    flexGrow: 1,
    backgroundColor: theme.palette.background.paper,
  },
}));

export default function SimpleTabs() {
  const classes = useStyles();
  const [value, setValue] = React.useState(0);

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  return (
    <div className={classes.root}>
      <AppBar position="static">
        <Tabs value={value} onChange={handleChange} aria-label="simple tabs example">
          <Tab label="Get information" {...a11yProps(0)} />
          <Tab label="Get to know your rights" {...a11yProps(1)} />
        
        </Tabs>
      </AppBar>
      <TabPanel value={value} index={0} className="getinfotabsmaindiv">
      <Grid container spacing={2} className="gridcontainer getaccesssection">
          <Grid item xs={12}>
            <div className="accesstaglinkholder">
              <a className="getaccesslinktag active">Your feed</a>
              <a className="getaccesslinktag">TB Basics</a>
              <a className="getaccesslinktag">Global News</a>
              <a className="getaccesslinktag">Messages</a>
              <a className="getaccesslinktag">Advocacy</a>
              <a className="getaccesslinktag">Updates</a>
            </div>
          </Grid>
         
         
          
          </Grid>
          <div className="tabcontent">
          <Grid container spacing={2} className="gridcontainer getstartedsection mt-15px getinfolistholder">
          <Grid item xs={4}>
           <p className="zero"> <img className="" src={imgUrl.womanmask} /></p>
          </Grid>
          <Grid item xs={8} className="getinforightcolumn">
          <p className="getinfolisttitle">What is the difference between latent TB infection and active...</p>
          <Grid container spacing={2} className="gridcontainer">
          <Grid item xs={12}>
          <p className="getinfolistsubtitle">It is important to know how to make difference between active and latent TB...</p>
          </Grid>
          </Grid>
          <Grid container spacing={2} className="gridcontainer">
          <Grid item xs={4} className="tagdetailholder">
          <a className="sourcetext">Source: STP, WHO</a>
            <RemoveIcon></RemoveIcon>
          </Grid>
         
          <Grid item xs={8} className="sourcedetailholder pl-0px pr-0px">
          <Grid container spacing={2} className="gridcontainer">
          <Grid item xs={5} className="likesholder">
           
            <FavoriteBorderIcon></FavoriteBorderIcon>
            <a className="liketext">38 Likes</a>
          </Grid>
         
          <Grid item xs={7} className="likesholder">
          <ChatBubbleOutlineIcon></ChatBubbleOutlineIcon>
            <a className="liketext">15 Comments</a>
          </Grid>
          </Grid>
          </Grid>
          </Grid>
          
          </Grid>
         
          
          </Grid>
          <Grid container spacing={2} className="gridcontainer getstartedsection mt-15px getinfolistholder">
          <Grid item xs={4}>
           <p className="zero"> <img className="" src={imgUrl.womanmask} /></p>
          </Grid>
          <Grid item xs={8} className="getinforightcolumn">
          <p className="getinfolisttitle">What is the difference between latent TB infection and active...</p>
          <Grid container spacing={2} className="gridcontainer">
          <Grid item xs={12}>
          <p className="getinfolistsubtitle">It is important to know how to make difference between active and latent TB...</p>
          </Grid>
          </Grid>
          <Grid container spacing={2} className="gridcontainer">
          <Grid item xs={4} className="tagdetailholder">
          <a className="sourcetext">Source: STP, WHO</a>
            <RemoveIcon></RemoveIcon>
          </Grid>
         
          <Grid item xs={8} className="sourcedetailholder pl-0px pr-0px">
          <Grid container spacing={2} className="gridcontainer">
          <Grid item xs={5} className="likesholder">
           
            <FavoriteBorderIcon></FavoriteBorderIcon>
            <a className="liketext">38 Likes</a>
          </Grid>
         
          <Grid item xs={7} className="likesholder">
          <ChatBubbleOutlineIcon></ChatBubbleOutlineIcon>
            <a className="liketext">15 Comments</a>
          </Grid>
          </Grid>
          </Grid>
          </Grid>
          
          </Grid>
         
          
          </Grid>
          <Grid container spacing={2} className="gridcontainer getstartedsection mt-15px getinfolistholder">
          <Grid item xs={4}>
           <p className="zero"> <img className="" src={imgUrl.womanmask} /></p>
          </Grid>
          <Grid item xs={8} className="getinforightcolumn">
          <p className="getinfolisttitle">What is the difference between latent TB infection and active...</p>
          <Grid container spacing={2} className="gridcontainer">
          <Grid item xs={12}>
          <p className="getinfolistsubtitle">It is important to know how to make difference between active and latent TB...</p>
          </Grid>
          </Grid>
          <Grid container spacing={2} className="gridcontainer">
          <Grid item xs={4} className="tagdetailholder">
          <a className="sourcetext">Source: STP, WHO</a>
            <RemoveIcon></RemoveIcon>
          </Grid>
         
          <Grid item xs={8} className="sourcedetailholder pl-0px pr-0px">
          <Grid container spacing={2} className="gridcontainer">
          <Grid item xs={5} className="likesholder">
           
            <FavoriteBorderIcon></FavoriteBorderIcon>
            <a className="liketext">38 Likes</a>
          </Grid>
         
          <Grid item xs={7} className="likesholder">
          <ChatBubbleOutlineIcon></ChatBubbleOutlineIcon>
            <a className="liketext">15 Comments</a>
          </Grid>
          </Grid>
          </Grid>
          </Grid>
          
          </Grid>
         
          
          </Grid>
          <Grid container spacing={2} className="gridcontainer getstartedsection mt-15px getinfolistholder border-none">
          <Grid item xs={4}>
           <p className="zero"> <img className="" src={imgUrl.womanmask} /></p>
          </Grid>
          <Grid item xs={8} className="getinforightcolumn">
          <p className="getinfolisttitle">What is the difference between latent TB infection and active...</p>
          <Grid container spacing={2} className="gridcontainer">
          <Grid item xs={12}>
          <p className="getinfolistsubtitle">It is important to know how to make difference between active and latent TB...</p>
          </Grid>
          </Grid>
          <Grid container spacing={2} className="gridcontainer">
          <Grid item xs={4} className="tagdetailholder">
          <a className="sourcetext">Source: STP, WHO</a>
            <RemoveIcon></RemoveIcon>
          </Grid>
         
          <Grid item xs={8} className="sourcedetailholder pl-0px pr-0px">
          <Grid container spacing={2} className="gridcontainer">
          <Grid item xs={5} className="likesholder">
           
            <FavoriteBorderIcon></FavoriteBorderIcon>
            <a className="liketext">38 Likes</a>
          </Grid>
         
          <Grid item xs={7} className="likesholder">
          <ChatBubbleOutlineIcon></ChatBubbleOutlineIcon>
            <a className="liketext">15 Comments</a>
          </Grid>
          </Grid>
          </Grid>
          </Grid>
          
          </Grid>
         
          
          </Grid>
          </div>
         
      </TabPanel>
      <TabPanel value={value} index={1} className="getinfotabsmaindiv">
      <Grid container spacing={2} className="gridcontainer getaccesssection">
          <Grid item xs={12}>
            <div className="accesstaglinkholder">
              <a className="getaccesslinktag active">Your feed</a>
              <a className="getaccesslinktag">TB Basics</a>
              <a className="getaccesslinktag">Global News</a>
              <a className="getaccesslinktag">Messages</a>
              <a className="getaccesslinktag">Advocacy</a>
              <a className="getaccesslinktag">Updates</a>
            </div>
          </Grid>
         
         
          
          </Grid>
          <div className="tabcontent">
          <Grid container spacing={2} className="gridcontainer getstartedsection mt-15px getinfolistholder">
          <Grid item xs={4}>
           <p className="zero"> <img className="" src={imgUrl.womanmask} /></p>
          </Grid>
          <Grid item xs={8} className="getinforightcolumn">
          <p className="getinfolisttitle">What is the difference between latent TB infection and active...</p>
          <Grid container spacing={2} className="gridcontainer">
          <Grid item xs={12}>
          <p className="getinfolistsubtitle">It is important to know how to make difference between active and latent TB...</p>
          </Grid>
          </Grid>
          <Grid container spacing={2} className="gridcontainer">
          <Grid item xs={4} className="tagdetailholder">
          <a className="sourcetext">Source: STP, WHO</a>
            <RemoveIcon></RemoveIcon>
          </Grid>
         
          <Grid item xs={8} className="sourcedetailholder pl-0px pr-0px">
          <Grid container spacing={2} className="gridcontainer">
          <Grid item xs={5} className="likesholder">
           
            <FavoriteBorderIcon></FavoriteBorderIcon>
            <a className="liketext">38 Likes</a>
          </Grid>
         
          <Grid item xs={7} className="likesholder">
          <ChatBubbleOutlineIcon></ChatBubbleOutlineIcon>
            <a className="liketext">15 Comments</a>
          </Grid>
          </Grid>
          </Grid>
          </Grid>
          
          </Grid>
         
          
          </Grid>
          <Grid container spacing={2} className="gridcontainer getstartedsection mt-15px getinfolistholder">
          <Grid item xs={4}>
           <p className="zero"> <img className="" src={imgUrl.womanmask} /></p>
          </Grid>
          <Grid item xs={8} className="getinforightcolumn">
          <p className="getinfolisttitle">What is the difference between latent TB infection and active...</p>
          <Grid container spacing={2} className="gridcontainer">
          <Grid item xs={12}>
          <p className="getinfolistsubtitle">It is important to know how to make difference between active and latent TB...</p>
          </Grid>
          </Grid>
          <Grid container spacing={2} className="gridcontainer">
          <Grid item xs={4} className="tagdetailholder">
          <a className="sourcetext">Source: STP, WHO</a>
            <RemoveIcon></RemoveIcon>
          </Grid>
         
          <Grid item xs={8} className="sourcedetailholder pl-0px pr-0px">
          <Grid container spacing={2} className="gridcontainer">
          <Grid item xs={5} className="likesholder">
           
            <FavoriteBorderIcon></FavoriteBorderIcon>
            <a className="liketext">38 Likes</a>
          </Grid>
         
          <Grid item xs={7} className="likesholder">
          <ChatBubbleOutlineIcon></ChatBubbleOutlineIcon>
            <a className="liketext">15 Comments</a>
          </Grid>
          </Grid>
          </Grid>
          </Grid>
          
          </Grid>
         
          
          </Grid>
          <Grid container spacing={2} className="gridcontainer getstartedsection mt-15px getinfolistholder">
          <Grid item xs={4}>
           <p className="zero"> <img className="" src={imgUrl.womanmask} /></p>
          </Grid>
          <Grid item xs={8} className="getinforightcolumn">
          <p className="getinfolisttitle">What is the difference between latent TB infection and active...</p>
          <Grid container spacing={2} className="gridcontainer">
          <Grid item xs={12}>
          <p className="getinfolistsubtitle">It is important to know how to make difference between active and latent TB...</p>
          </Grid>
          </Grid>
          <Grid container spacing={2} className="gridcontainer">
          <Grid item xs={4} className="tagdetailholder">
          <a className="sourcetext">Source: STP, WHO</a>
            <RemoveIcon></RemoveIcon>
          </Grid>
         
          <Grid item xs={8} className="sourcedetailholder pl-0px pr-0px">
          <Grid container spacing={2} className="gridcontainer">
          <Grid item xs={5} className="likesholder">
           
            <FavoriteBorderIcon></FavoriteBorderIcon>
            <a className="liketext">38 Likes</a>
          </Grid>
         
          <Grid item xs={7} className="likesholder">
          <ChatBubbleOutlineIcon></ChatBubbleOutlineIcon>
            <a className="liketext">15 Comments</a>
          </Grid>
          </Grid>
          </Grid>
          </Grid>
          
          </Grid>
         
          
          </Grid>
          <Grid container spacing={2} className="gridcontainer getstartedsection mt-15px getinfolistholder border-none">
          <Grid item xs={4}>
           <p className="zero"> <img className="" src={imgUrl.womanmask} /></p>
          </Grid>
          <Grid item xs={8} className="getinforightcolumn">
          <p className="getinfolisttitle">What is the difference between latent TB infection and active...</p>
          <Grid container spacing={2} className="gridcontainer">
          <Grid item xs={12}>
          <p className="getinfolistsubtitle">It is important to know how to make difference between active and latent TB...</p>
          </Grid>
          </Grid>
          <Grid container spacing={2} className="gridcontainer">
          <Grid item xs={4} className="tagdetailholder">
          <a className="sourcetext">Source: STP, WHO</a>
            <RemoveIcon></RemoveIcon>
          </Grid>
         
          <Grid item xs={8} className="sourcedetailholder pl-0px pr-0px">
          <Grid container spacing={2} className="gridcontainer">
          <Grid item xs={5} className="likesholder">
           
            <FavoriteBorderIcon></FavoriteBorderIcon>
            <a className="liketext">38 Likes</a>
          </Grid>
         
          <Grid item xs={7} className="likesholder">
          <ChatBubbleOutlineIcon></ChatBubbleOutlineIcon>
            <a className="liketext">15 Comments</a>
          </Grid>
          </Grid>
          </Grid>
          </Grid>
          
          </Grid>
         
          
          </Grid>
          </div>
      </TabPanel>
     
    </div>
  );
}
