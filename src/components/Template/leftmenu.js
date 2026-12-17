import React from 'react';
import clsx from 'clsx';
import { makeStyles } from '@material-ui/core/styles';
import SwipeableDrawer from '@material-ui/core/SwipeableDrawer';
import Button from '@material-ui/core/Button';
import List from '@material-ui/core/List';
import Divider from '@material-ui/core/Divider';
import ListItem from '@material-ui/core/ListItem';
import ListItemIcon from '@material-ui/core/ListItemIcon';
import ListItemText from '@material-ui/core/ListItemText';
import InboxIcon from '@material-ui/icons/MoveToInbox';
import MailIcon from '@material-ui/icons/Mail';
import ListSubheader from '@material-ui/core/ListSubheader';
import DraftsIcon from '@material-ui/icons/Drafts';
import SendIcon from '@material-ui/icons/Send';
import ExpandLess from '@material-ui/icons/ExpandLess';
import ExpandMore from '@material-ui/icons/ExpandMore';
import StarBorder from '@material-ui/icons/StarBorder';
import Collapse from '@material-ui/core/Collapse';
import imgUrl from '../../assets/images/imageUrl';
import Grid from '@material-ui/core/Grid';

const useStyles = makeStyles({
  list: {
    width: 250,
  },
  fullList: {
    width: 'auto',
  },
});

export default function SwipeableTemporaryDrawer() {
  const classes = useStyles();
  const [state, setState] = React.useState({
    top: false,
    left: false,
    bottom: false,
    right: false,
  });

  const toggleDrawer = (anchor, open) => (event) => {
    if (event && event.type === 'keydown' && (event.key === 'Tab' || event.key === 'Shift')) {
      return;
    }

    setState({ ...state, [anchor]: open });
  };

  const [open, setOpen] = React.useState(true);

  const handleClick = () => {
    setOpen(!open);
  };

  const list = (anchor) => (
    <div
      className={clsx(classes.list, {
        [classes.fullList]: anchor === 'top' || anchor === 'bottom',
      })}
      role="presentation"
      onClick={toggleDrawer(anchor, false)}
      onKeyDown={toggleDrawer(anchor, false)}
    >
       <Grid container spacing={2} className="gridcontainer leftmenubgorange leftmenuusernameholder">
       <Grid item xs={3}>
       <img className="" src={imgUrl.leftmenuuser} />
       </Grid>
       <Grid item xs={9}>
        <p className='leftmenuusername'>Ted Mendes</p>
       </Grid>
       </Grid>
     <div className='menulistcontainer'>
       <List
      component="nav"
      aria-labelledby="nested-list-subheader"
    
      className={classes.root}
    >
      
     
      <ListItem button>
        <ListItemIcon>
        <img className="" src={imgUrl.usercircle} />
        </ListItemIcon>
        <ListItemText className='leftmenuname' primary="Change user profile" />
      </ListItem>
      <ListItem button onClick={handleClick}>
        <ListItemIcon>
        <img className="" src={imgUrl.translateicon} />
        </ListItemIcon>
        <ListItemText className='leftmenuname' primary="Change langugage" />
        {open ? <ExpandLess /> : <ExpandMore />}
      </ListItem>
      <Collapse in={open} timeout="auto" unmountOnExit>
        <List component="div" disablePadding>
          <ListItem button className={classes.nested}>
            <ListItemIcon>
              <StarBorder />
            </ListItemIcon>
            <ListItemText primary="Starred" />
          </ListItem>
        </List>
      </Collapse>
      <ListItem button onClick={handleClick}>
        <ListItemIcon>
        <img className="" src={imgUrl.switchthemeicon} />
        </ListItemIcon>
        <ListItemText className='leftmenuname' primary="Switch Theme" />
        {open ? <ExpandLess /> : <ExpandMore />}
      </ListItem>
      <Collapse in={open} timeout="auto" unmountOnExit>
        <List component="div" disablePadding>
          <ListItem button className={classes.nested}>
            <ListItemIcon>
              <StarBorder />
            </ListItemIcon>
            <ListItemText primary="Starred" />
          </ListItem>
        </List>
      </Collapse>
    </List>
    <Divider />
      <List component="nav" aria-label="main mailbox folders">
        <ListItem button>
          <ListItemIcon>
          <img className="" src={imgUrl.appguideicon} />
          </ListItemIcon>
          <ListItemText className='leftmenuname' primary="App Guide" />
        </ListItem>
        <ListItem button>
          <ListItemIcon>
          <img className="" src={imgUrl.reloadicon} />
          </ListItemIcon>
          <ListItemText className='leftmenuname' primary="Reload Data" />
        </ListItem>
        <ListItem button>
          <ListItemIcon>
          <img className="" src={imgUrl.resetappicon} />
          </ListItemIcon>
          <ListItemText className='leftmenuname' primary="Reset App" />
        </ListItem>
      </List>
      <Divider />
      <List component="nav" aria-label="main mailbox folders">
        <ListItem button>
          <ListItemIcon>
          <img className="" src={imgUrl.shareicon} />
          </ListItemIcon>
          <ListItemText className='leftmenuname' primary="Tell a friend about this" />
        </ListItem>
        <ListItem button>
          <ListItemIcon>
          <img className="" src={imgUrl.feedbackicon} />
          </ListItemIcon>
          <ListItemText className='leftmenuname' primary="Give Feedback" />
        </ListItem>
        <ListItem button>
          <ListItemIcon>
          <img className="" src={imgUrl.termsicon} />
          </ListItemIcon>
          <ListItemText className='leftmenuname' primary="Terms and conditions" />
        </ListItem>
      </List>
      </div>
      <div className='bottomversionholder'>
      <Grid container spacing={2} className="gridcontainer">
      <Grid item xs={12}>
        <p className='appinfoname'>App info (Version: 1.2.3)</p>
        <p className='leftmenupowerby'>Powered by</p>
        <p className='zero'>
        <img className="" src={imgUrl.durelogo} />
        </p>
        </Grid>
        </Grid>
      </div>
    </div>
  );

  return (
    <div>
      {['left'].map((anchor) => (
        <React.Fragment key={anchor}>
          <Button onClick={toggleDrawer(anchor, true)}>{anchor}</Button>
          <SwipeableDrawer
            anchor={anchor}
            open={state[anchor]}
            onClose={toggleDrawer(anchor, false)}
            onOpen={toggleDrawer(anchor, true)}
          >
            {list(anchor)}
          </SwipeableDrawer>
        </React.Fragment>
      ))}
    </div>
  );
}
