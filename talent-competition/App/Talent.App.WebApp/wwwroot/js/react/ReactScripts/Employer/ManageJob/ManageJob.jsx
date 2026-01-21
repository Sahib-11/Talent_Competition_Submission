import React from 'react';
import ReactDOM from 'react-dom';
import Cookies from 'js-cookie';
import LoggedInBanner from '../../Layout/Banner/LoggedInBanner.jsx';
import { LoggedInNavigation } from '../../Layout/LoggedInNavigation.jsx';
import { JobSummaryCard } from './JobSummaryCard.jsx';
import { BodyWrapper, loaderData } from '../../Layout/BodyWrapper.jsx';
import { Pagination, Icon, Dropdown, Checkbox, Accordion, Form, Segment } from 'semantic-ui-react';

export default class ManageJob extends React.Component {
    constructor(props) {
        super(props);
        let loader = loaderData
        loader.allowedUsers.push("Employer");
        loader.allowedUsers.push("Recruiter");
        //console.log(loader)
        this.state = {
            loadJobs: [],
            loaderData: loader,
            activePage: 1,
            sortBy: {
                date: "desc"
            },
            filter: {
                showActive: true,
                showClosed: false,
                showDraft: true,
                showExpired: true,
                showUnexpired: true
            },
            totalPages: 1,
            activeIndex: ""
        }
        this.loadData = this.loadData.bind(this);
        this.init = this.init.bind(this);
        this.loadNewData = this.loadNewData.bind(this);
        //your functions go here
    };

    init() {
        let loaderData = TalentUtil.deepCopy(this.state.loaderData)
        loaderData.isLoading = false;
        // this.setState({ loaderData });//comment this

        //set loaderData.isLoading to false after getting data
        //this.loadData(() =>
        //    this.setState({ loaderData })
        //)

        //console.log(this.state.loaderData)

        let ld = TalentUtil.deepCopy(this.state.loaderData)
        ld.isLoading = true;
        this.setState({ loaderData: ld }, () => {
            this.loadData(() => {
                let done = TalentUtil.deepCopy(this.state.loaderData)
                done.isLoading = false;
                this.setState({ loaderData: done })
            })
        });
    }

    componentDidMount() {
        this.init();
    };

    loadData(callback) {
        var link = 'http://localhost:51689/listing/listing/getSortedEmployerJobs';
        var cookies = Cookies.get('talentAuthToken');
        // your ajax call and other logic goes here
        const limit = 6;

        const params =
            `?activePage=${this.state.activePage}` +
            `&sortbyDate=${this.state.sortBy.date}` +
            `&showActive=${this.state.filter.showActive}` +
            `&showClosed=${this.state.filter.showClosed}` +
            `&showDraft=${this.state.filter.showDraft}` +
            `&showExpired=${this.state.filter.showExpired}` +
            `&showUnexpired=${this.state.filter.showUnexpired}` +
            `&limit=${limit}`;

        $.ajax({
            url: link + params,
            headers: {
                'Authorization': 'Bearer ' + cookies,
                'Content-Type': 'application/json'
            },
            type: "GET",
            contentType: "application/json",
            dataType: "json",
            success: function (res) {
                if (res && res.success) {
                    const jobs = res.myJobs || [];
                    const totalCount = res.totalCount || 0;
                    const totalPages = Math.max(1, Math.ceil(totalCount / limit));

                    this.setState({
                        loadJobs: jobs,
                        totalPages: totalPages
                    }, () => {
                        if (callback) callback();
                    });
                } else {
                    TalentUtil.notification.show(res && res.message ? res.message : "Error while retriving Jobs", "error", null, null);
                    if (callback) callback();
                }
            }.bind(this),
            error: function () {
                TalentUtil.notification.show("Error while retriving Jobs", "error", null, null);
                if (callback) callback();
            }.bind(this)
        });
    }

    loadNewData(data) {
        var loader = this.state.loaderData;
        loader.isLoading = true;
        data[loaderData] = loader;
        this.setState(data, () => {
            this.loadData(() => {
                loader.isLoading = false;
                this.setState({
                    loadData: loader
                })
            })
        });
    }

    handleSelectJob(id) {
        // intentionally left empty
    }

    render() {
        return (
            <BodyWrapper reload={this.init} loaderData={this.state.loaderData}>
                <div className="ui container">
                    {this.state.loadJobs && this.state.loadJobs.length > 0 ? (
                        <div className="ui three stackable cards">
                            {this.state.loadJobs.map((job, idx) => (
                                <JobSummaryCard
                                    key={job.Id || idx}
                                    job={Object.assign({}, job, {
                                        Location: job.location || job.Location || (job.JobDetails && job.JobDetails.Location) || (job.jobDetails && job.jobDetails.location)
                                    })}
                                    onSelect={this.handleSelectJob}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="ui message">
                            <div className="header">No jobs found</div>
                            <p>There are no jobs to display.</p>
                        </div>
                    )}
                </div>
            </BodyWrapper>
        )
    }
}